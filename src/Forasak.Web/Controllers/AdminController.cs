using System.Text.Json;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Controllers;

[ApiController, Authorize(Roles = "Admin"), Route("api/v1/admin")]
public sealed class AdminController(ForasakDbContext db) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken ct) => Ok(new
    {
        content = await db.ContentItems.CountAsync(ct), team = await db.TeamMembers.CountAsync(ct), news = await db.NewsItems.CountAsync(ct), stories = await db.StoryItems.CountAsync(ct),
        subscribers = await db.Subscribers.CountAsync(ct), feedback = await db.FeedbackResponses.CountAsync(ct), inquiries = await db.Inquiries.CountAsync(ct)
    });

    [HttpGet("content")]
    public async Task<IActionResult> Content(CancellationToken ct) => Ok(await db.ContentItems.AsNoTracking().OrderByDescending(x => x.UpdatedAt).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, type = x.Type.ToString(), status = x.Status.ToString(), x.UpdatedAt }).ToListAsync(ct));

    [HttpPost("content"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateContent(ContentRequest request, CancellationToken ct)
    {
        if (await db.ContentItems.AnyAsync(x => x.Slug == request.Slug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        var item = new ContentItem(); Apply(item, request); db.ContentItems.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/content/{item.Id}", new { item.Id });
    }

    [HttpPut("content/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateContent(Guid id, ContentRequest request, CancellationToken ct)
    {
        var item = await db.ContentItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        Apply(item, request); await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpDelete("content/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> ArchiveContent(Guid id, CancellationToken ct)
    {
        var item = await db.ContentItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        item.Status = PublishStatus.Archived; item.UpdatedAt = DateTimeOffset.UtcNow; await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpGet("team")]
    public async Task<IActionResult> Team(CancellationToken ct) => Ok(await db.TeamMembers.AsNoTracking().OrderBy(x => x.NameEn).Select(x => new { x.Id, x.Slug, x.NameAr, x.NameEn, x.RoleAr, x.RoleEn, status = x.Status.ToString(), x.ImageUrl }).ToListAsync(ct));

    [HttpGet("news")]
    public async Task<IActionResult> News(CancellationToken ct) => Ok(await db.NewsItems.AsNoTracking().OrderByDescending(x => x.EventDate).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, x.Type, status = x.Status.ToString(), x.EventDate }).ToListAsync(ct));

    [HttpGet("stories")]
    public async Task<IActionResult> Stories(CancellationToken ct) => Ok(await db.StoryItems.AsNoTracking().OrderByDescending(x => x.PublishedAt).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, status = x.Status.ToString() }).ToListAsync(ct));

    [HttpGet("subscribers")]
    public async Task<IActionResult> Subscribers(CancellationToken ct) => Ok(await db.Subscribers.AsNoTracking().OrderByDescending(x => x.ConsentedAt).Select(x => new { x.Id, x.Email, x.ConsentedAt, status = x.UnsubscribedAt == null ? "subscribed" : "unsubscribed", x.AgeRange, x.StudyStatus, x.DiscoverySource }).ToListAsync(ct));

    [HttpGet("feedback")]
    public async Task<IActionResult> Feedback(CancellationToken ct) => Ok(await db.FeedbackResponses.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.Rating, x.Comment, x.CreatedAt }).ToListAsync(ct));

    [HttpGet("inquiries")]
    public async Task<IActionResult> Inquiries(CancellationToken ct) => Ok(await db.Inquiries.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.Name, x.Email, x.Subject, x.Message, kind = x.Kind.ToString(), status = x.Status.ToString(), x.CreatedAt }).ToListAsync(ct));

    [HttpPatch("inquiries/{id:guid}/status"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateInquiryStatus(Guid id, [FromBody] SubmissionStatus status, CancellationToken ct)
    {
        var item = await db.Inquiries.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        item.Status = status; await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpGet("subscribers/export")]
    public async Task<FileContentResult> ExportSubscribers(CancellationToken ct)
    {
        var rows = await db.Subscribers.AsNoTracking().OrderBy(x => x.Email).ToListAsync(ct);
        var csv = "email,consentedAt,status,ageRange,studyStatus,discoverySource\n" + string.Join('\n', rows.Select(x => string.Join(',', Escape(x.Email), Escape(x.ConsentedAt.ToString("O")), x.UnsubscribedAt is null ? "subscribed" : "unsubscribed", Escape(x.AgeRange), Escape(x.StudyStatus), Escape(x.DiscoverySource))));
        return File(System.Text.Encoding.UTF8.GetBytes(csv), "text/csv", "forasak-subscribers.csv");
    }

    private static void Apply(ContentItem item, ContentRequest request)
    {
        item.Slug = request.Slug.Trim().ToLowerInvariant(); item.Type = request.Type; item.TitleAr = request.TitleAr.Trim(); item.TitleEn = request.TitleEn.Trim(); item.SummaryAr = request.SummaryAr.Trim(); item.SummaryEn = request.SummaryEn.Trim(); item.BodyAr = request.BodyAr.Trim(); item.BodyEn = request.BodyEn.Trim(); item.OutcomesJson = JsonSerializer.Serialize(request.Outcomes ?? []); item.CoverMediaUrl = request.Image; item.ResourceUrl = request.ResourceUrl; item.EventDate = request.Date; item.DurationMinutes = request.DurationMinutes; item.Status = request.Status; item.UpdatedAt = DateTimeOffset.UtcNow; item.PublishedAt = request.Status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt;
    }
    private static string Escape(string? value) => $"\"{(value ?? string.Empty).Replace("\"", "\"\"")}\"";
}
