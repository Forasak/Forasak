using System.Text.Json;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Controllers;

[ApiController, Route("api/v1")]
public sealed class PublicContentController(ForasakDbContext db) : ControllerBase
{
    [HttpGet("content")]
    public async Task<ActionResult<PageResponse<ContentResponse>>> Content([FromQuery] string? type, [FromQuery] string? q, [FromQuery] int page = 1, [FromQuery] int pageSize = 12, CancellationToken ct = default)
    {
        page = Math.Max(page, 1); pageSize = Math.Clamp(pageSize, 1, 50);
        if (page > 10000 || q?.Length > 200)
        {
            return BadRequest(new ProblemDetails { Title = "Invalid page or search length.", Status = 400 });
        }
        var query = db.ContentItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published);
        if (Enum.TryParse<ContentType>(type, true, out var parsed))
        {
            query = query.Where(x => x.Type == parsed);
        }
        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(x => x.TitleAr.Contains(q) || x.TitleEn.Contains(q) || x.SummaryAr.Contains(q) || x.SummaryEn.Contains(q));
        }
        var total = await query.CountAsync(ct);
        var entities = await query.OrderByDescending(x => x.PublishedAt).ThenBy(x => x.TitleEn).ThenBy(x => x.Id).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
        var items = entities.Select(ToContentResponse).ToArray();
        return Ok(new PageResponse<ContentResponse>(items, page, pageSize, total));
    }

    [HttpGet("content/{slug}")]
    public async Task<ActionResult<ContentResponse>> ContentBySlug(string slug, CancellationToken ct)
        => (await db.ContentItems.AsNoTracking().Where(x => x.Slug == slug && x.Status == PublishStatus.Published).SingleOrDefaultAsync(ct)) is { } item ? Ok(ToContentResponse(item)) : NotFound();

    [HttpGet("team")]
    public async Task<ActionResult<IReadOnlyList<TeamResponse>>> Team(CancellationToken ct)
        => Ok((await db.TeamMembers.AsNoTracking().Where(x => x.Status == PublishStatus.Published).OrderBy(x => x.DisplayOrder).ThenBy(x => x.NameEn).ToListAsync(ct)).Select(ToTeamResponse).ToArray());

    [HttpGet("team/{slug}")]
    public async Task<ActionResult<TeamResponse>> TeamBySlug(string slug, CancellationToken ct)
        => (await db.TeamMembers.AsNoTracking().Where(x => x.Slug == slug && x.Status == PublishStatus.Published).SingleOrDefaultAsync(ct)) is { } item ? Ok(ToTeamResponse(item)) : NotFound();

    [HttpGet("news")]
    public async Task<ActionResult<IReadOnlyList<NewsResponse>>> News(CancellationToken ct)
        => Ok(await db.NewsItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published).OrderByDescending(x => x.EventDate ?? x.PublishedAt).Select(ToNews).ToListAsync(ct));

    [HttpGet("news/{slug}")]
    public async Task<ActionResult<NewsResponse>> NewsBySlug(string slug, CancellationToken ct)
        => (await db.NewsItems.AsNoTracking().Where(x => x.Slug == slug && x.Status == PublishStatus.Published).Select(ToNews).SingleOrDefaultAsync(ct)) is { } item ? Ok(item) : NotFound();

    [HttpGet("stories")]
    public async Task<ActionResult<IReadOnlyList<StoryResponse>>> Stories(CancellationToken ct)
        => Ok(await db.StoryItems.AsNoTracking().Where(x => x.Status == PublishStatus.Published).OrderByDescending(x => x.PublishedAt).Select(ToStory).ToListAsync(ct));

    [HttpGet("stories/{slug}")]
    public async Task<ActionResult<StoryResponse>> StoryBySlug(string slug, CancellationToken ct)
        => (await db.StoryItems.AsNoTracking().Where(x => x.Slug == slug && x.Status == PublishStatus.Published).Select(ToStory).SingleOrDefaultAsync(ct)) is { } item ? Ok(item) : NotFound();

    private static ContentResponse ToContentResponse(ContentItem x) => new(x.Id, x.Slug, x.Type.ToString().ToLowerInvariant(), new(x.TitleAr, x.TitleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), JsonSerializer.Deserialize<string[]>(x.OutcomesJson) ?? [], x.CoverMediaUrl, x.ResourceUrl, x.EventDate, x.DurationMinutes, x.Instructor, x.CourseKey);
    private static TeamResponse ToTeamResponse(TeamMember x) => new(x.Id, x.Slug, new(x.NameAr, x.NameEn), new(x.RoleAr, x.RoleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.ImageUrl, string.IsNullOrWhiteSpace(x.QuoteAr) && string.IsNullOrWhiteSpace(x.QuoteEn) ? null : new(x.QuoteAr ?? string.Empty, x.QuoteEn ?? string.Empty), JsonSerializer.Deserialize<string[]>(x.ProfessionalLinksJson ?? "[]") ?? []);
    private static readonly System.Linq.Expressions.Expression<Func<NewsItem, NewsResponse>> ToNews = x => new(x.Id, x.Slug, new(x.TitleAr, x.TitleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.Type, x.ImageUrl, x.ExternalUrl, x.EventDate);
    private static readonly System.Linq.Expressions.Expression<Func<StoryItem, StoryResponse>> ToStory = x => new(x.Id, x.Slug, new(x.TitleAr, x.TitleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.ImageUrl, x.ExternalUrl);
}
