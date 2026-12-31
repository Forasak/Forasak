using System.Diagnostics;
using System.Diagnostics.Metrics;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

namespace Forasak.Web.Operations;

public static class Telemetry
{
    public const string Service = "Forasak.Api";
    public static readonly ActivitySource Source = new(Service);
    private static readonly Meter Instruments = new(Service);
    public static readonly Histogram<double> Duration = Instruments.CreateHistogram<double>("forasak.http.duration", "s");
    public static readonly Counter<long> Mail = Instruments.CreateCounter<long>("forasak.mail.attempts");
    public static readonly Counter<long> DatabaseErrors = Instruments.CreateCounter<long>("forasak.db.failures");

    public static void Configure(WebApplicationBuilder builder)
    {
        // Framework request-start and HttpClient messages may include an unsubscribe token or relay URL.
        builder.Logging.AddFilter("Microsoft.AspNetCore.Hosting.Diagnostics", LogLevel.Warning);
        builder.Logging.AddFilter("System.Net.Http.HttpClient", LogLevel.None);
        builder.Logging.AddFilter("Microsoft.EntityFrameworkCore.Database.Command", LogLevel.Warning);
        builder.Logging.AddJsonConsole(options =>
        {
            options.IncludeScopes = false;
            options.UseUtcTimestamp = true;
            options.TimestampFormat = "O";
        });
        builder.Services.AddTransient<OutboundTrace>();
        builder.Services.AddSingleton<DatabaseTiming>();
        if (!builder.Configuration.GetValue<bool>("Telemetry:Enabled")) { return; }

        var endpoint = builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"];
        if (!Uri.TryCreate(endpoint, UriKind.Absolute, out var uri) || uri.UserInfo.Length != 0 ||
            uri.Query.Length != 0 || uri.Fragment.Length != 0 ||
            !(uri.Scheme == "https" || (uri.Scheme == "http" && uri.IsLoopback)))
        {
            throw new InvalidOperationException("Configure a trusted HTTPS OTLP collector or a loopback test collector.");
        }
        var ratio = builder.Configuration.GetValue("Telemetry:SampleRatio", 0.05);
        if (!double.IsFinite(ratio) || ratio is < 0 or > 1) { throw new InvalidOperationException("Invalid trace sample ratio."); }
        builder.Services.AddOpenTelemetry().ConfigureResource(r => r.AddService(Service))
            .WithTracing(t => t.AddSource(Service).SetSampler(new TraceIdRatioBasedSampler(ratio)).AddOtlpExporter())
            .WithMetrics(m => m.AddMeter(Service, "System.Runtime").AddOtlpExporter());
    }
}

public sealed partial class RequestTelemetry(RequestDelegate next, ILogger<RequestTelemetry> logger)
{
    [LoggerMessage(4400, LogLevel.Information, "HTTP {Method} {Route} status {Status} in {ElapsedMs} ms trace {TraceId}")]
    private partial void Completed(string method, string route, int status, double elapsedMs, string traceId);

    [LoggerMessage(4401, LogLevel.Warning, "HTTP {Method} {Route} status {Status} in {ElapsedMs} ms trace {TraceId}")]
    private partial void Problem(string method, string route, int status, double elapsedMs, string traceId);

    public async Task InvokeAsync(HttpContext context)
    {
        var route = (context.GetEndpoint() as RouteEndpoint)?.RoutePattern.RawText ?? "unmatched";
        var method = context.Request.Method switch
        {
            "GET" or "HEAD" or "POST" or "PUT" or "PATCH" or "DELETE" or "OPTIONS" => context.Request.Method,
            _ => "OTHER"
        };
        using var span = Telemetry.Source.StartActivity("api.request", ActivityKind.Internal);
        var traceId = Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier;
        context.Response.Headers["X-Trace-Id"] = traceId;
        var started = Stopwatch.GetTimestamp();
        var status = 500;
        try
        {
            await next(context);
            status = context.Response.StatusCode;
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            status = 499;
            throw;
        }
        finally
        {
            var elapsed = Stopwatch.GetElapsedTime(started);
            span?.SetTag("http.route", route).SetTag("http.request.method", method).SetTag("http.response.status_code", status);
            if (status >= 500) { span?.SetStatus(ActivityStatusCode.Error); }
            Telemetry.Duration.Record(elapsed.TotalSeconds, new TagList
            {
                { "http.route", route }, { "http.request.method", method }, { "http.response.status_code", status }
            });
            var ms = Math.Round(elapsed.TotalMilliseconds, 1);
            if (status >= 500 || status == 429 || ms >= 1500) { Problem(method, route, status, ms, traceId); }
            else if (context.Request.Path.StartsWithSegments("/api")) { Completed(method, route, status, ms, traceId); }
        }
    }
}

public sealed class OutboundTrace : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        using var span = Telemetry.Source.StartActivity("dependency.http", ActivityKind.Client);
        span?.SetTag("provider", request.RequestUri?.Host == "script.google.com" ? "mail" : "storage");
        try
        {
            var response = await base.SendAsync(request, cancellationToken);
            span?.SetTag("http.response.status_code", (int)response.StatusCode);
            if (!response.IsSuccessStatusCode) { span?.SetStatus(ActivityStatusCode.Error); }
            return response;
        }
        catch
        {
            span?.SetStatus(ActivityStatusCode.Error);
            throw;
        }
    }
}
