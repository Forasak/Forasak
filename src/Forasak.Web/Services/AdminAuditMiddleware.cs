using System.Security.Claims;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;

namespace Forasak.Web.Services;

public sealed class AdminAuditMiddleware(ForasakDbContext db, ILogger<AdminAuditMiddleware> logger) : IMiddleware
{
    private static readonly Action<ILogger, string, Exception?> AuditFailed = LoggerMessage.Define<string>(LogLevel.Error, new EventId(4301, "AdminAuditPersistenceFailed"), "Unable to persist the administrative audit event for {Path}.");

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        await next(context);

        if (!context.Request.Path.StartsWithSegments("/api/v1/admin") ||
            HttpMethods.IsGet(context.Request.Method) ||
            context.Response.StatusCode < 200 || context.Response.StatusCode >= 300 ||
            !context.User.IsInRole("Admin"))
        {
            return;
        }

        var segments = context.Request.Path.Value!.Split('/', StringSplitOptions.RemoveEmptyEntries);
        var resourceType = segments.Length > 3 ? segments[3] : "admin";
        Guid? resourceId = segments.Skip(4).Select(value => Guid.TryParse(value, out var id) ? id : (Guid?)null).FirstOrDefault(value => value.HasValue);
        var actor = context.User.FindFirstValue(ClaimTypes.Email) ?? context.User.Identity?.Name ?? "admin";
        db.AdminAuditEvents.Add(new AdminAuditEvent
        {
            Actor = actor,
            Action = context.Request.Method,
            ResourceType = resourceType,
            ResourceId = resourceId,
        });

        try
        {
            await db.SaveChangesAsync(context.RequestAborted);
        }
        catch (Exception exception)
        {
            AuditFailed(logger, context.Request.Path, exception);
        }
    }
}
