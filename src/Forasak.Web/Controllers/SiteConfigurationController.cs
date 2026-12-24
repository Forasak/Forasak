using System.Text.Json.Nodes;
using Forasak.Application.SiteConfiguration;
using Forasak.Infrastructure.SiteConfiguration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace Forasak.Web.Controllers;

[ApiController]
public sealed class SiteConfigurationController(ISiteConfigurationStore store) : ControllerBase
{
    [HttpGet("/api/v1/site-config")]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var published = await store.GetPublishedAsync(cancellationToken);
        var etag = $"W/\"{published["revision"]?.GetValue<int>() ?? 1}\"";
        if (Request.Headers.IfNoneMatch.Contains(etag))
        {
            return StatusCode(StatusCodes.Status304NotModified);
        }
        Response.Headers.ETag = etag;
        Response.Headers.CacheControl = "public, no-cache, must-revalidate";
        published.Remove("updatedBy");
        published.Remove("publishedBy");
        return Ok(published);
    }

    [Authorize(Roles = "Admin"), HttpGet("/api/v1/admin/site-config")]
    public async Task<IActionResult> Draft(CancellationToken cancellationToken)
    {
        return Ok(await store.GetDraftAsync(cancellationToken));
    }

    [Authorize(Roles = "Admin"), HttpGet("/api/v1/admin/site-config/history")]
    public async Task<IActionResult> History(CancellationToken cancellationToken)
    {
        return Ok(await store.GetHistoryAsync(cancellationToken));
    }

    [Authorize(Roles = "Admin"), HttpDelete("/api/v1/admin/site-config/history/{revision:int}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteHistory(int revision, CancellationToken cancellationToken)
    {
        try
        {
            await store.DeleteHistoryAsync(revision, cancellationToken);
            return NoContent();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new ProblemDetails { Title = "Configuration revision cannot be deleted.", Detail = exception.Message, Status = 409 });
        }
    }

    [Authorize(Roles = "Admin"), HttpPost("/api/v1/admin/site-config/draft"), ValidateAntiForgeryToken]
    public async Task<IActionResult> SaveDraft([FromBody] JsonObject configuration, CancellationToken cancellationToken)
    {
        return await Execute(() => store.SaveDraftAsync(configuration, ReadRevision(configuration), Actor(), cancellationToken));
    }

    [Authorize(Roles = "Admin"), HttpPost("/api/v1/admin/site-config/publish"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Publish([FromBody] JsonObject configuration, CancellationToken cancellationToken)
    {
        return await Execute(() => store.PublishAsync(ReadRevision(configuration), Actor(), cancellationToken));
    }

    [Authorize(Roles = "Admin"), HttpPost("/api/v1/admin/site-config/rollback/{revision:int}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Rollback(int revision, [FromBody] JsonObject configuration, CancellationToken cancellationToken)
    {
        return await Execute(() => store.RollbackAsync(revision, ReadRevision(configuration), Actor(), cancellationToken));
    }

    private async Task<IActionResult> Execute(Func<Task<JsonObject>> operation)
    {
        try { return Ok(await operation()); }
        catch (ConfigurationConflictException exception) { return Conflict(new ProblemDetails { Title = "Configuration conflict.", Detail = exception.Message, Status = 409 }); }
        catch (InvalidOperationException exception) { return BadRequest(new ProblemDetails { Title = "Invalid configuration.", Detail = exception.Message, Status = 400 }); }
    }

    private string Actor() => User.Identity?.Name ?? User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value ?? "admin";
    private static int ReadRevision(JsonObject configuration) => configuration["revision"]?.GetValue<int>() ?? 1;
}
