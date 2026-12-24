using System.Net;
using System.Text.Json;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Services;

internal static class PublicPages
{
    private static readonly Dictionary<string, string[]> Pages = Load<string[]>("routes.json");
    private static readonly Dictionary<string, string[][]> Story = Load<string[][]>("journey.json");

    private static string Journey(string path, bool en)
    {
        if (path is not ("/" or "/experience")) { return ""; }
        var languageIndex = en ? 1 : 0;
        var steps = string.Concat(Story["chapters"].Select(step =>
            $"<li><strong>{H(step[languageIndex])}</strong> · {H(step[languageIndex + 2])}</li>"));
        var paragraphs = path == "/experience" ? string.Concat(Story["experience"].Select(x => $"<p>{H(x[languageIndex])}</p>")) : "";
        return $"<ol>{steps}</ol>{paragraphs}";
    }


    private static Dictionary<string, T> Load<T>(string resource)
    {
        using var stream = typeof(PublicPages).Assembly.GetManifestResourceStream(resource)!;
        return JsonSerializer.Deserialize<Dictionary<string, T>>(stream)!;
    }

    internal static IEnumerable<string> Paths => Pages.Keys;
    internal static string Origin(HttpRequest request, IConfiguration configuration) =>
        (configuration["Public:BaseUrl"] ?? $"{request.Scheme}://{request.Host}").TrimEnd('/');

    private sealed record Page(string Title, string Description, string? Image, string? Body = null);

    private static async Task<Page?> ResolveAsync(string path, bool en, ForasakDbContext db, CancellationToken ct)
    {
        if (Pages.TryGetValue(path, out var data))
        {
            return new Page(data[en ? 1 : 0], data[en ? 3 : 2], path == "/" ? "/media/community.webp" : "/media/bridge.webp");
        }
        var parts = path.Split('/');
        if (parts.Length != 3) { return null; }
        var slug = parts[2];
        return parts[1] switch
        {
            "content" => await db.ContentItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published && x.Slug == slug)
                .Select(x => new Page(en ? x.TitleEn : x.TitleAr, en ? x.SummaryEn : x.SummaryAr, x.CoverMediaUrl, en ? x.BodyEn : x.BodyAr)).SingleOrDefaultAsync(ct),
            "team" => await db.TeamMembers.AsNoTracking().Where(x => x.Status == PublishStatus.Published && x.Slug == slug)
                .Select(x => new Page(en ? x.NameEn : x.NameAr, en ? x.SummaryEn : x.SummaryAr, "/og/team/" + x.Slug + ".png", en ? x.BodyEn : x.BodyAr)).SingleOrDefaultAsync(ct),
            "news" => await db.NewsItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published && x.Slug == slug)
                .Select(x => new Page(en ? x.TitleEn : x.TitleAr, en ? x.SummaryEn : x.SummaryAr, x.ImageUrl, en ? x.BodyEn : x.BodyAr)).SingleOrDefaultAsync(ct),
            "stories" => await db.StoryItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published && x.Slug == slug)
                .Select(x => new Page(en ? x.TitleEn : x.TitleAr, en ? x.SummaryEn : x.SummaryAr, "/og/story/" + x.Slug + ".png", en ? x.BodyEn : x.BodyAr)).SingleOrDefaultAsync(ct),
            _ => null
        };
    }

    internal static void UseFrontend(this WebApplication app)
    {
        var folder = Path.Combine(app.Environment.ContentRootPath, "Client");
        if (app.Environment.IsDevelopment() && !Directory.Exists(folder))
        {
            folder = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "../../frontend/dist"));
        }
        var file = Path.Combine(folder, "index.html");
        if (!File.Exists(file))
        {
            app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}").WithStaticAssets();
            return;
        }

        var template = File.ReadAllText(file);
        var start = template.IndexOf("<meta name=\"description\"", StringComparison.Ordinal);
        var end = template.IndexOf("</title>", StringComparison.Ordinal);
        if (start < 0 || end <= start) { throw new InvalidOperationException("Invalid Vite HTML template."); }
        template = template[..start] + template[(end + 8)..];
        var provider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(folder);
        app.Lifetime.ApplicationStopped.Register(provider.Dispose);
        app.UseWhen(ctx => ctx.Request.Path.StartsWithSegments("/assets") ||
            ctx.Request.Path.StartsWithSegments("/media") || ctx.Request.Path.StartsWithSegments("/fonts"),
            assets => assets.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = provider,
                OnPrepareResponse = fileContext =>
                {
                    if (fileContext.Context.Request.Path.StartsWithSegments("/assets"))
                    {
                        fileContext.Context.Response.Headers.CacheControl = "public,max-age=31536000,immutable";
                    }
                }
            }));
        app.MapFallback(async context =>
        {
            var request = context.Request;
            var path = request.Path.Value ?? "/";
            if (request.Path.StartsWithSegments("/api") || request.Path.StartsWithSegments("/og"))
            {
                context.Response.StatusCode = 404;
                return;
            }
            if (path is "/content/application/guide" || (path.Length > 1 && path.EndsWith('/') && !path.StartsWith("//", StringComparison.Ordinal)))
            {
                var target = path == "/content/application/guide" ? "/guide" : path.TrimEnd('/');
                if (target == "/guide" || Pages.ContainsKey(target))
                {
                    context.Response.Redirect(target + request.QueryString, permanent: true);
                    return;
                }
            }
            var en = request.Query["lang"] == "en";
            var db = context.RequestServices.GetRequiredService<ForasakDbContext>();
            var page = await ResolveAsync(path, en, db, context.RequestAborted);
            var admin = request.Path.StartsWithSegments("/admin");
            if (page is null && !admin) { context.Response.StatusCode = 404; }
            var indexable = page is not null && !request.Query.ContainsKey("q");
            if (!indexable) { context.Response.Headers["X-Robots-Tag"] = "noindex, follow"; }
            var origin = Origin(request, app.Configuration);
            var title = page?.Title ?? (admin ? "Forasak Studio" : en ? "Page not found" : "الصفحة غير موجودة");
            var description = page?.Description ?? "";
            if (path == "/")
            {
                var store = context.RequestServices.GetRequiredService<Forasak.Application.SiteConfiguration.ISiteConfigurationStore>();
                var seo = (await store.GetPublishedAsync(context.RequestAborted))["seo"];
                var language = en ? "en" : "ar";
                title = seo?["title"]?[language]?.GetValue<string>() ?? title;
                description = seo?["description"]?[language]?.GetValue<string>() ?? description;
            }
            var head = Head(origin, path, en, title, description, page?.Image, indexable);
            var menu = string.Join(" · ", Pages.Select(pair =>
                $"<a href=\"{pair.Key}{(en ? "?lang=en" : "")}\">{H(pair.Value[en ? 1 : 0])}</a>"));
            var body = $"""
                <article class="initial-page">
                  <h1>{H(title)}</h1><p>{H(description)}</p><p>{H(page?.Body)}</p>
                  {Journey(path, en)}
                  <details><summary>{(en ? "Explore Forasak" : "استكشف فرصك")}</summary><nav>{menu}</nav></details>
                </article>
                """;
            var html = template.Replace("<html lang=\"ar\" dir=\"rtl\">", en ? "<html lang=\"en\" dir=\"ltr\">" : "<html lang=\"ar\" dir=\"rtl\">", StringComparison.Ordinal)
                .Replace("</head>", head + "</head>", StringComparison.Ordinal)
                .Replace("<div id=\"app\"></div>", $"<div id=\"app\">{body}</div>", StringComparison.Ordinal);
            context.Response.ContentType = "text/html; charset=utf-8";
            await context.Response.WriteAsync(html, context.RequestAborted);
        });
    }

    private static string H(string? value) => WebUtility.HtmlEncode(value) ?? "";

    private static string Head(string origin, string path, bool en, string title, string description, string? image, bool indexable)
    {
        var html = $"<title>{H(title)}</title><meta name=\"description\" content=\"{H(description)}\"><link rel=\"icon\" href=\"/media/logo.webp\">";
        if (path == "/") { html += "<link rel=\"preload\" as=\"image\" href=\"/media/community.webp\" fetchpriority=\"high\">"; }
        if (!indexable) { return html + "<meta name=\"robots\" content=\"noindex,follow\">"; }
        var arUrl = origin + path;
        var url = arUrl + (en ? "?lang=en" : "");
        var photo = image is not null && Uri.TryCreate(new Uri(origin), image, out var uri) && uri.Scheme is "http" or "https"
            ? uri.AbsoluteUri : origin + "/media/bridge.webp";
        var schema = JsonSerializer.Serialize(new Dictionary<string, object>
        {
            ["@context"] = "https://schema.org", ["@type"] = "WebPage", ["name"] = title,
            ["description"] = description, ["url"] = url, ["inLanguage"] = en ? "en" : "ar", ["image"] = photo,
            ["isPartOf"] = new Dictionary<string, object>
            {
                ["@type"] = "WebSite", ["name"] = "Forasak", ["url"] = origin + "/",
                ["publisher"] = new Dictionary<string, string> { ["@type"] = "Organization", ["name"] = "Forasak", ["alternateName"] = "فرصك", ["logo"] = origin + "/media/logo.webp" }
            }
        });
        return html + $"""
            <link rel="canonical" href="{H(url)}">
            <link rel="alternate" hreflang="ar" href="{H(arUrl)}">
            <link rel="alternate" hreflang="en" href="{H(arUrl)}?lang=en">
            <link rel="alternate" hreflang="x-default" href="{H(arUrl)}">
            <meta name="robots" content="index,follow,max-image-preview:large">
            <meta property="og:title" content="{H(title)}">
            <meta property="og:description" content="{H(description)}">
            <meta property="og:image" content="{H(photo)}">
            <meta property="og:url" content="{H(url)}">
            <meta property="og:type" content="{(Pages.ContainsKey(path) ? "website" : "article")}">
            <meta name="twitter:card" content="summary_large_image">
            <script type="application/ld+json" id="forasak-schema">{schema}</script>
            """;
    }
}
