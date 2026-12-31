using Forasak.Web.Operations;
using Forasak.Application.Reporting;
using Forasak.Infrastructure.Reporting;
using Forasak.Application.Catalogue;
using Forasak.Infrastructure.Catalogue;
using Forasak.Application.SiteConfiguration;
using Forasak.Infrastructure.Identity;
using Forasak.Infrastructure.Persistence;
using Forasak.Infrastructure.Email;
using Forasak.Infrastructure.SiteConfiguration;
using Forasak.Infrastructure.Storage;
using Forasak.Web.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Threading.RateLimiting;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
Telemetry.Configure(builder);

builder.WebHost.ConfigureKestrel(options => {
    options.AddServerHeader = false;
    options.Limits.MaxRequestBodySize = 21 * 1024 * 1024;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(15);
});

builder.Services.AddControllersWithViews().AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddProblemDetails();
builder.Services.AddResponseCompression(options => options.EnableForHttps = true);
builder.Services.AddRequestTimeouts(options =>
{
    options.DefaultPolicy = new Microsoft.AspNetCore.Http.Timeouts.RequestTimeoutPolicy
    {
        Timeout = TimeSpan.FromSeconds(60)
    };
});
var connectionString = builder.Configuration.GetConnectionString("Forasak") ?? builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException("ConnectionStrings:Forasak is required. Configure the authorized PostgreSQL connection in User Secrets or the deployment environment.");
}
builder.Services.AddDbContext<ForasakDbContext>((services, options) =>
{
    options.AddInterceptors(services.GetRequiredService<DatabaseTiming>());
    options.UseNpgsql(connectionString, postgres => postgres.CommandTimeout(25));
});
builder.Services.AddIdentity<ApplicationUser, IdentityRole<Guid>>(options =>
{
    options.Password.RequiredLength = 12;
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.User.RequireUniqueEmail = true;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
})
    .AddEntityFrameworkStores<ForasakDbContext>()
    .AddDefaultTokenProviders();
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "forasak.admin";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.None : CookieSecurePolicy.Always;
    // The SPA is hosted on Vercel while the API is hosted on Azure. Cross-origin
    // credentialed requests require a Secure, cross-site cookie in production.
    options.Cookie.SameSite = builder.Environment.IsDevelopment() ? SameSiteMode.Lax : SameSiteMode.None;
    options.ExpireTimeSpan = TimeSpan.FromHours(2);
    options.SlidingExpiration = false;
    options.LoginPath = "/api/v1/auth/login";
});
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
    options.Cookie.SameSite = builder.Environment.IsDevelopment() ? SameSiteMode.Lax : SameSiteMode.None;
});
builder.Services.AddScoped<DatabaseInitializer>();
builder.Services.AddScoped<IPublicCatalogue, PublicCatalogue>();
builder.Services.AddScoped<IAdminReports, AdminReports>();
builder.Services.AddHostedService<Forasak.Web.WelcomeWorker>();
builder.Services.AddScoped<ISiteConfigurationStore, PostgresSiteConfigurationStore>();
builder.Services.AddHttpClient<SupabaseStorageService>(client => client.Timeout = TimeSpan.FromSeconds(30))
    .AddHttpMessageHandler<OutboundTrace>()
    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });
if (builder.Environment.IsDevelopment() && string.Equals(builder.Configuration["Media:Provider"], "Local", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddScoped<IMediaStorage, LocalMediaStorageService>();
}
else
{
    builder.Services.AddScoped<IMediaStorage>(services => services.GetRequiredService<SupabaseStorageService>());
}
builder.Services.AddScoped<OpenGraphImageService>();
builder.Services.AddSingleton<MediaOptimizationService>();
builder.Services.AddSingleton<SubscriptionLinks>();
var useMailApp = string.Equals(builder.Configuration["Email:Provider"], "AppsScript", StringComparison.OrdinalIgnoreCase);
if (useMailApp)
{
    builder.Services.AddHttpClient<IEmailSender, AppsScriptEmailSender>(client => client.Timeout = TimeSpan.FromSeconds(22)).AddHttpMessageHandler<OutboundTrace>();
}
else
{
    builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
}
builder.Services.AddScoped<AdminAuditMiddleware>();
builder.Services.AddHealthChecks().AddDbContextCheck<ForasakDbContext>("database");
var corsOrigins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [];
if (corsOrigins.Contains("*", StringComparer.Ordinal) || (!builder.Environment.IsDevelopment() &&
    (corsOrigins.Length == 0 || corsOrigins.Any(value => !ProductionSettings.IsOrigin(value)))))
{
    throw new InvalidOperationException("Cors:Origins must contain the deployed frontend origin outside Development.");
}
builder.Services.AddCors(options => options.AddPolicy("frontend", policy => policy
    .WithOrigins(corsOrigins.Length > 0 ? corsOrigins : ["http://localhost:5173"])
    .AllowCredentials()
    .AllowAnyHeader()
    .AllowAnyMethod()));
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = (rejection, _) =>
    {
        rejection.HttpContext.Response.Headers.RetryAfter = "60";
        return ValueTask.CompletedTask;
    };
    options.AddPolicy("sign-in", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 12, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
    options.AddPolicy("media-upload", _ => RateLimitPartition.GetConcurrencyLimiter(
        "uploads", _ => new ConcurrencyLimiterOptions { PermitLimit = 2, QueueLimit = 0 }));
    options.AddPolicy("public-write", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
});

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    ProductionSettings.Validate(builder.Configuration, connectionString);
    using var startup = app.Services.CreateScope();
    var awaitingOfficialRelay = useMailApp && string.IsNullOrWhiteSpace(builder.Configuration["Email:OfficialRelayUrl"]);
    if ((!awaitingOfficialRelay && !startup.ServiceProvider.GetRequiredService<IEmailSender>().IsConfigured) ||
        (!useMailApp && string.Equals(builder.Configuration["Email:UseSsl"], "false", StringComparison.OrdinalIgnoreCase)) ||
        (useMailApp && !Uri.TryCreate(builder.Configuration["Email:BrandImageUrl"], UriKind.Absolute, out _)) ||
        !Uri.TryCreate(builder.Configuration["Email:PublicApiUrl"], UriKind.Absolute, out var origin) || origin.Scheme != "https")
    {
        throw new InvalidOperationException("Configure the selected email provider, brand image, inbox and HTTPS Email:PublicApiUrl before production startup.");
    }
}

if (args.Contains("--reconcile-admin-password", StringComparer.OrdinalIgnoreCase))
{
    if (!app.Environment.IsDevelopment())
    {
        throw new InvalidOperationException("Admin password reconciliation is restricted to the Development environment.");
    }

    using var maintenanceScope = app.Services.CreateScope();
    var initializer = maintenanceScope.ServiceProvider.GetRequiredService<DatabaseInitializer>();
    await initializer.InitializeAsync();
    await initializer.ReconcileAdminPasswordAsync();
    return;
}

if (args.Contains("--replace-catalog-with-examples", StringComparer.OrdinalIgnoreCase))
{
    if (!app.Environment.IsDevelopment())
    {
        throw new InvalidOperationException("Catalog replacement is restricted to the Development environment.");
    }

    using var maintenanceScope = app.Services.CreateScope();
    var initializer = maintenanceScope.ServiceProvider.GetRequiredService<DatabaseInitializer>();
    await initializer.InitializeAsync();
    await initializer.ReplaceCatalogWithForasakExamplesAsync();
    return;
}

// Configure the HTTP request pipeline.
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    if (context.Request.Path.StartsWithSegments("/api/v1/admin") ||
        context.Request.Path.StartsWithSegments("/api/v1/auth") ||
        context.Request.Path.StartsWithSegments("/api/v1/leave") ||
        context.Request.Path.StartsWithSegments("/admin"))
    {
        context.Response.OnStarting(() =>
        {
            context.Response.Headers.CacheControl = "private, no-store";
            context.Response.Headers["Referrer-Policy"] = "no-referrer";
            return Task.CompletedTask;
        });
    }
    context.Response.Headers["Content-Security-Policy"] = "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; media-src 'self' https:; img-src 'self' data: https:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' https://www.googletagmanager.com; connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://*.google-analytics.com";
    await next();
});
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler();
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseResponseCompression();
app.UseStaticFiles();
app.UseRouting();
app.UseMiddleware<RequestTelemetry>();
app.UseRequestTimeouts();
app.UseCors("frontend");
app.UseRateLimiter();
app.UseAuthentication();

app.UseAuthorization();
app.UseMiddleware<AdminAuditMiddleware>();

using (var scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<DatabaseInitializer>().InitializeAsync();
}

app.MapHealthChecks("/livez", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/healthz");
app.MapControllers();
app.MapStaticAssets();

app.UseFrontend();

app.Run();
