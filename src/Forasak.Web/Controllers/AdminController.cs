using System.Text;
using System.Net.Mail;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Models;
using Forasak.Web.Services;
using Forasak.Infrastructure.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Controllers;

[ApiController, Authorize(Roles = "Admin"), Route("api/v1/admin")]
public sealed class AdminController(ForasakDbContext db, IEmailSender? emailSender = null, IConfiguration? configuration = null, SubscriptionLinks? links = null) : ControllerBase
{
    private static readonly JsonSerializerOptions DraftJsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };
    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken ct) => Ok(new
    {
        content = await db.ContentItems.CountAsync(ct),
        team = await db.TeamMembers.CountAsync(ct),
        news = await db.NewsItems.CountAsync(ct),
        stories = await db.StoryItems.CountAsync(ct),
        subscribers = await db.Subscribers.CountAsync(x => x.UnsubscribedAt == null, ct),
        feedback = await db.FeedbackResponses.CountAsync(ct),
        inquiries = await db.Inquiries.CountAsync(ct)
    });

    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard(CancellationToken ct)
    {
        var summary = new
        {
            content = await db.ContentItems.CountAsync(ct),
            team = await db.TeamMembers.CountAsync(ct),
            news = await db.NewsItems.CountAsync(ct),
            stories = await db.StoryItems.CountAsync(ct),
            subscribers = await db.Subscribers.CountAsync(x => x.UnsubscribedAt == null, ct),
            feedback = await db.FeedbackResponses.CountAsync(ct),
            inquiries = await db.Inquiries.CountAsync(ct)
        };
        var content = await db.ContentItems.AsNoTracking().OrderByDescending(x => x.UpdatedAt).Take(12).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, type = x.Type.ToString(), status = x.DraftJson != null ? "Draft" : x.Status.ToString(), hasDraft = x.DraftJson != null, image = x.CoverMediaUrl, x.UpdatedAt }).ToListAsync(ct);
        var byType = await db.ContentItems.AsNoTracking().GroupBy(x => x.Type).Select(group => new { type = group.Key.ToString(), count = group.Count() }).ToListAsync(ct);
        var published = await db.ContentItems.AsNoTracking().CountAsync(x => x.Status == PublishStatus.Published, ct);
        var activity = await db.AdminAuditEvents.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(8).Select(x => new { x.Id, x.Actor, x.Action, x.ResourceType, x.ResourceId, x.CreatedAt }).ToListAsync(ct);
        var archived = await db.ContentItems.CountAsync(x => x.Status == PublishStatus.Archived, ct);
        var pendingWelcome = await db.Subscribers.CountAsync(x => x.UnsubscribedAt == null && x.WelcomeDueAt != null, ct);
        var openInquiries = await db.Inquiries.CountAsync(x => x.Status != SubmissionStatus.Resolved, ct);
        return Ok(new { summary, content, byType, published, archived, activity, openInquiries, pendingWelcome, emailConfigured = emailSender?.IsConfigured == true });
    }

    [HttpGet("activity")]
    public async Task<IActionResult> Activity([FromQuery] int take = 10, CancellationToken ct = default)
        => Ok(await db.AdminAuditEvents.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(Math.Clamp(take, 1, 50)).Select(x => new { x.Id, x.Actor, x.Action, x.ResourceType, x.ResourceId, x.CreatedAt }).ToListAsync(ct));

    [HttpGet("content")]
    public async Task<IActionResult> Content(CancellationToken ct) => Ok(await db.ContentItems.AsNoTracking().OrderByDescending(x => x.UpdatedAt).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, type = x.Type.ToString(), status = x.DraftJson != null ? "Draft" : x.Status.ToString(), hasDraft = x.DraftJson != null, x.UpdatedAt }).ToListAsync(ct));

    [HttpGet("content/{id:guid}")]
    public async Task<IActionResult> GetContent(Guid id, CancellationToken ct) => await db.ContentItems.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct) is { } item ? Ok(AdminJson(item)) : NotFound();

    [HttpPost("content"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateContent(ContentRequest request, CancellationToken ct)
    {
        if (!ValidContentUrls(request))
        {
            return InvalidUrls();
        }
        var item = new ContentItem(); Apply(item, request);
        if (await db.ContentItems.AnyAsync(x => x.Slug == item.Slug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        db.ContentItems.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/content/{item.Id}", new { item.Id });
    }

    [HttpPut("content/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateContent(Guid id, ContentRequest request, CancellationToken ct)
    {
        if (!ValidContentUrls(request))
        {
            return InvalidUrls();
        }
        var item = await db.ContentItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        var candidateSlug = string.IsNullOrWhiteSpace(request.Slug) ? item.Slug : NormalizeSlug(request.Slug);
        if (await db.ContentItems.AnyAsync(x => x.Id != id && x.Slug == candidateSlug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        if (!SaveDraftIfPublished(item, request))
        {
            Apply(item, request);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpDelete("content/{id:guid}"), ValidateAntiForgeryToken]
    public Task<IActionResult> ArchiveContent(Guid id, CancellationToken ct) => SetContentStatus(id, PublishStatus.Archived, ct);

    [HttpPost("content/{id:guid}/publish"), ValidateAntiForgeryToken]
    public Task<IActionResult> PublishContent(Guid id, CancellationToken ct) => PublishContentVersion(id, ct);

    [HttpPost("content/{id:guid}/unpublish"), ValidateAntiForgeryToken]
    public Task<IActionResult> UnpublishContent(Guid id, CancellationToken ct) => SetContentStatus(id, PublishStatus.Draft, ct);

    [HttpGet("team")]
    public async Task<IActionResult> Team(CancellationToken ct) => Ok(await db.TeamMembers.AsNoTracking().OrderBy(x => x.DisplayOrder).ThenBy(x => x.NameEn).Select(x => new { x.Id, x.Slug, x.DisplayOrder, x.NameAr, x.NameEn, x.RoleAr, x.RoleEn, x.SummaryAr, x.SummaryEn, status = x.DraftJson != null ? "Draft" : x.Status.ToString(), hasDraft = x.DraftJson != null, x.ImageUrl, x.UpdatedAt }).ToListAsync(ct));

    [HttpGet("team/{id:guid}")]
    public async Task<IActionResult> GetTeam(Guid id, CancellationToken ct) => await db.TeamMembers.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct) is { } item ? Ok(AdminJson(item)) : NotFound();

    [HttpPost("team"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateTeam(TeamRequest request, CancellationToken ct)
    {
        if (!ValidTeamUrls(request))
        {
            return InvalidUrls();
        }
        var item = new TeamMember(); Apply(item, request);
        if (await db.TeamMembers.AnyAsync(x => x.Slug == item.Slug, ct))
        {
            if (string.IsNullOrWhiteSpace(request.Slug))
            {
                item.Slug = await NextAvailableTeamSlug(item.Slug, ct);
            }
            else
            {
                return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
            }
        }
        db.TeamMembers.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/team/{item.Id}", new { item.Id });
    }

    [HttpPut("team/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateTeam(Guid id, TeamRequest request, CancellationToken ct)
    {
        if (!ValidTeamUrls(request))
        {
            return InvalidUrls();
        }
        var item = await db.TeamMembers.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        var candidateSlug = string.IsNullOrWhiteSpace(request.Slug) ? item.Slug : NormalizeSlug(request.Slug);
        if (await db.TeamMembers.AnyAsync(x => x.Id != id && x.Slug == candidateSlug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        if (!SaveDraftIfPublished(item, request))
        {
            Apply(item, request);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpDelete("team/{id:guid}"), ValidateAntiForgeryToken]
    public Task<IActionResult> ArchiveTeam(Guid id, CancellationToken ct) => SetTeamStatus(id, PublishStatus.Archived, ct);

    [HttpPost("team/{id:guid}/publish"), ValidateAntiForgeryToken]
    public Task<IActionResult> PublishTeam(Guid id, CancellationToken ct) => PublishTeamVersion(id, ct);

    [HttpPost("team/{id:guid}/unpublish"), ValidateAntiForgeryToken]
    public Task<IActionResult> UnpublishTeam(Guid id, CancellationToken ct) => SetTeamStatus(id, PublishStatus.Draft, ct);

    [HttpGet("news")]
    public async Task<IActionResult> News(CancellationToken ct) => Ok(await db.NewsItems.AsNoTracking().OrderByDescending(x => x.EventDate).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, x.SummaryAr, x.SummaryEn, x.Type, status = x.DraftJson != null ? "Draft" : x.Status.ToString(), hasDraft = x.DraftJson != null, x.EventDate, x.ImageUrl, x.ExternalUrl }).ToListAsync(ct));

    [HttpGet("news/{id:guid}")]
    public async Task<IActionResult> GetNews(Guid id, CancellationToken ct) => await db.NewsItems.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct) is { } item ? Ok(AdminJson(item)) : NotFound();

    [HttpPost("news"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateNews(NewsRequest request, CancellationToken ct)
    {
        if (!ValidNewsUrls(request))
        {
            return InvalidUrls();
        }
        var item = new NewsItem(); Apply(item, request);
        if (await db.NewsItems.AnyAsync(x => x.Slug == item.Slug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        db.NewsItems.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/news/{item.Id}", new { item.Id });
    }

    [HttpPut("news/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateNews(Guid id, NewsRequest request, CancellationToken ct)
    {
        if (!ValidNewsUrls(request))
        {
            return InvalidUrls();
        }
        var item = await db.NewsItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        var candidateSlug = string.IsNullOrWhiteSpace(request.Slug) ? item.Slug : NormalizeSlug(request.Slug);
        if (await db.NewsItems.AnyAsync(x => x.Id != id && x.Slug == candidateSlug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        if (!SaveDraftIfPublished(item, request))
        {
            Apply(item, request);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpDelete("news/{id:guid}"), ValidateAntiForgeryToken]
    public Task<IActionResult> ArchiveNews(Guid id, CancellationToken ct) => SetNewsStatus(id, PublishStatus.Archived, ct);

    [HttpPost("news/{id:guid}/publish"), ValidateAntiForgeryToken]
    public Task<IActionResult> PublishNews(Guid id, CancellationToken ct) => PublishNewsVersion(id, ct);

    [HttpPost("news/{id:guid}/unpublish"), ValidateAntiForgeryToken]
    public Task<IActionResult> UnpublishNews(Guid id, CancellationToken ct) => SetNewsStatus(id, PublishStatus.Draft, ct);

    [HttpGet("stories")]
    public async Task<IActionResult> Stories(CancellationToken ct) => Ok(await db.StoryItems.AsNoTracking().OrderByDescending(x => x.PublishedAt).Select(x => new { x.Id, x.Slug, x.TitleAr, x.TitleEn, x.SummaryAr, x.SummaryEn, status = x.DraftJson != null ? "Draft" : x.Status.ToString(), hasDraft = x.DraftJson != null }).ToListAsync(ct));

    [HttpGet("stories/{id:guid}")]
    public async Task<IActionResult> GetStory(Guid id, CancellationToken ct) => await db.StoryItems.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct) is { } item ? Ok(AdminJson(item)) : NotFound();

    [HttpPost("stories"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateStory(StoryRequest request, CancellationToken ct)
    {
        if (!ValidStoryUrls(request))
        {
            return InvalidUrls();
        }
        var item = new StoryItem(); Apply(item, request);
        if (await db.StoryItems.AnyAsync(x => x.Slug == item.Slug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        db.StoryItems.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/stories/{item.Id}", new { item.Id });
    }

    [HttpPut("stories/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateStory(Guid id, StoryRequest request, CancellationToken ct)
    {
        if (!ValidStoryUrls(request))
        {
            return InvalidUrls();
        }
        var item = await db.StoryItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        var candidateSlug = string.IsNullOrWhiteSpace(request.Slug) ? item.Slug : NormalizeSlug(request.Slug);
        if (await db.StoryItems.AnyAsync(x => x.Id != id && x.Slug == candidateSlug, ct))
        {
            return Conflict(new ProblemDetails { Title = "Slug already exists.", Status = 409 });
        }
        if (!SaveDraftIfPublished(item, request))
        {
            Apply(item, request);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    [HttpDelete("stories/{id:guid}"), ValidateAntiForgeryToken]
    public Task<IActionResult> ArchiveStory(Guid id, CancellationToken ct) => SetStoryStatus(id, PublishStatus.Archived, ct);

    [HttpPost("stories/{id:guid}/publish"), ValidateAntiForgeryToken]
    public Task<IActionResult> PublishStory(Guid id, CancellationToken ct) => PublishStoryVersion(id, ct);

    [HttpPost("stories/{id:guid}/unpublish"), ValidateAntiForgeryToken]
    public Task<IActionResult> UnpublishStory(Guid id, CancellationToken ct) => SetStoryStatus(id, PublishStatus.Draft, ct);

    [HttpGet("categories")]
    public async Task<IActionResult> Categories(CancellationToken ct) => Ok(await db.Categories.AsNoTracking().OrderBy(x => x.NameEn).ToListAsync(ct));

    [HttpPost("categories"), ValidateAntiForgeryToken]
    public async Task<IActionResult> CreateCategory(CategoryRequest request, CancellationToken ct)
    {
        var key = NormalizeSlug(request.Key);
        if (await db.Categories.AnyAsync(x => x.Key == key, ct))
        {
            return Conflict(new ProblemDetails { Title = "Category already exists.", Status = 409 });
        }
        var item = new Category { Key = key, NameAr = request.NameAr.Trim(), NameEn = request.NameEn.Trim(), Color = request.Color.Trim() };
        db.Categories.Add(item); await db.SaveChangesAsync(ct); return Created($"/api/v1/admin/categories/{item.Id}", item);
    }

    [HttpDelete("categories/{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> DeleteCategory(Guid id, CancellationToken ct)
    {
        var item = await db.Categories.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        if (await db.ContentItems.AnyAsync(x => x.CategoryId == id, ct))
        {
            return Conflict(new ProblemDetails { Title = "The category cannot be deleted while content records use it.", Status = StatusCodes.Status409Conflict });
        }

        db.Categories.Remove(item);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("subscribers")]
    public async Task<IActionResult> Subscribers(CancellationToken ct) => Ok(await db.Subscribers.AsNoTracking().OrderByDescending(x => x.ConsentedAt).Select(x => new { x.Id, x.Email, x.ConsentedAt, status = x.UnsubscribedAt == null ? "subscribed" : "unsubscribed", x.AgeRange, x.StudyStatus, x.DiscoverySource }).ToListAsync(ct));

    [HttpGet("feedback")]
    public async Task<IActionResult> Feedback(CancellationToken ct) => Ok(await db.FeedbackResponses.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.Name, x.Rating, x.Comment, x.CreatedAt }).ToListAsync(ct));

    [HttpGet("feedback/stats")]
    public async Task<IActionResult> FeedbackStats(CancellationToken ct)
    {
        var aggregate = await db.FeedbackResponses.AsNoTracking().GroupBy(_ => 1).Select(g => new { count = g.Count(), average = g.Average(x => (double)x.Rating) }).SingleOrDefaultAsync(ct);
        return Ok(new { count = aggregate?.count ?? 0, average = aggregate?.average ?? 0 });
    }

    [HttpGet("inquiries")]
    public async Task<IActionResult> Inquiries(CancellationToken ct) => Ok(await db.Inquiries.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.Name, x.Email, x.Subject, x.Message, kind = x.Kind.ToString(), status = x.Status.ToString(), x.EmailDeliveryStatus, x.EmailDeliveryAttempts, x.EmailLastAttemptAt, x.CreatedAt }).ToListAsync(ct));

    [HttpPatch("inquiries/{id:guid}/status"), ValidateAntiForgeryToken]
    public async Task<IActionResult> UpdateInquiryStatus(Guid id, [FromBody] SubmissionStatus status, CancellationToken ct)
    {
        if (!Enum.IsDefined(status))
        {
            return BadRequest();
        }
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
        var rows = await db.Subscribers.AsNoTracking().OrderBy(x => x.Email)
            .Select(x => new { x.Email, x.ConsentedAt, x.UnsubscribedAt, x.AgeRange, x.StudyStatus, x.DiscoverySource }).ToListAsync(ct);
        var csv = new StringBuilder("\uFEFFemail,consentedAt,status,ageRange,studyStatus,discoverySource\r\n");
        foreach (var row in rows)
        {
            csv.AppendJoin(',', Escape(row.Email), Escape(row.ConsentedAt.ToString("O")),
                row.UnsubscribedAt is null ? "subscribed" : "unsubscribed", Escape(row.AgeRange),
                Escape(row.StudyStatus), Escape(row.DiscoverySource)).Append("\r\n");
        }
        return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv; charset=utf-8", "forasak-subscribers.csv");
    }

    [HttpPost("subscribers/broadcast"), ValidateAntiForgeryToken]
    public async Task<IActionResult> BroadcastSubscribers(BroadcastEmailRequest request, CancellationToken ct)
    {
        var subscribers = await db.Subscribers.AsNoTracking().Where(x => x.UnsubscribedAt == null).Select(x => new { x.Id, x.ConsentedAt, x.Email }).ToListAsync(ct);
        if (emailSender is null || !emailSender.IsConfigured)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Email delivery is not configured.", Detail = "Configure the selected email provider and recipient inbox before sending campaigns.", Status = 503 });
        }

        var template = EmailTemplate.Broadcast(request.Body.Trim(), configuration?["Email:BrandImageUrl"], configuration?["Email:PublicSiteUrl"], request.Subject.Trim());
        var sent = 0;
        var failed = 0;
        foreach (var subscriber in subscribers)
        {
            try
            {
                await emailSender.SendMessageAsync(subscriber.Email, request.Subject.Trim(), template.Html, template.Text, ct, links?.Create(subscriber.Id, subscriber.ConsentedAt));
                sent++;
            }
            catch (EmailNotConfiguredException)
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Email delivery is not configured.", Status = 503 });
            }
            catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
            {
                _ = exception;
                failed++;
            }
        }
        return Ok(new { sent, failed, total = subscribers.Count });
    }

    private async Task<IActionResult> SetContentStatus(Guid id, PublishStatus status, CancellationToken ct)
    {
        var item = await db.ContentItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        SetStatus(item, status); await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> PublishContentVersion(Guid id, CancellationToken ct)
    {
        var item = await db.ContentItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        if (DeserializeDraft<ContentRequest>(item.DraftJson) is { } draft)
        {
            draft.Status = PublishStatus.Published;
            Apply(item, draft);
            ClearDraft(item);
        }
        else
        {
            SetStatus(item, PublishStatus.Published);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> SetTeamStatus(Guid id, PublishStatus status, CancellationToken ct)
    {
        var item = await db.TeamMembers.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        SetStatus(item, status); await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> PublishTeamVersion(Guid id, CancellationToken ct)
    {
        var item = await db.TeamMembers.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        if (DeserializeDraft<TeamRequest>(item.DraftJson) is { } draft)
        {
            draft.Status = PublishStatus.Published;
            Apply(item, draft);
            ClearDraft(item);
        }
        else
        {
            SetStatus(item, PublishStatus.Published);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> SetNewsStatus(Guid id, PublishStatus status, CancellationToken ct)
    {
        var item = await db.NewsItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        SetStatus(item, status); await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> PublishNewsVersion(Guid id, CancellationToken ct)
    {
        var item = await db.NewsItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        if (DeserializeDraft<NewsRequest>(item.DraftJson) is { } draft)
        {
            draft.Status = PublishStatus.Published;
            Apply(item, draft);
            ClearDraft(item);
        }
        else
        {
            SetStatus(item, PublishStatus.Published);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> SetStoryStatus(Guid id, PublishStatus status, CancellationToken ct)
    {
        var item = await db.StoryItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        SetStatus(item, status); await db.SaveChangesAsync(ct); return NoContent();
    }

    private async Task<IActionResult> PublishStoryVersion(Guid id, CancellationToken ct)
    {
        var item = await db.StoryItems.FindAsync([id], ct);
        if (item is null)
        {
            return NotFound();
        }
        if (DeserializeDraft<StoryRequest>(item.DraftJson) is { } draft)
        {
            draft.Status = PublishStatus.Published;
            Apply(item, draft);
            ClearDraft(item);
        }
        else
        {
            SetStatus(item, PublishStatus.Published);
        }
        await db.SaveChangesAsync(ct); return NoContent();
    }
    private static void SetStatus(PublishableEntity item, PublishStatus status) { item.Status = status; item.PublishedAt = status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt; item.UpdatedAt = DateTimeOffset.UtcNow; }

    private static bool SaveDraftIfPublished(PublishableEntity item, object request)
    {
        if (item.Status != PublishStatus.Published || request is not ContentRequest and not TeamRequest and not NewsRequest and not StoryRequest)
        {
            ClearDraft(item);
            return false;
        }
        var requestedStatus = request switch
        {
            ContentRequest value => value.Status,
            TeamRequest value => value.Status,
            NewsRequest value => value.Status,
            StoryRequest value => value.Status,
            _ => PublishStatus.Draft
        };
        if (requestedStatus != PublishStatus.Draft)
        {
            ClearDraft(item);
            return false;
        }
        item.DraftJson = JsonSerializer.Serialize(request, request.GetType(), DraftJsonOptions);
        item.DraftUpdatedAt = DateTimeOffset.UtcNow;
        item.UpdatedAt = DateTimeOffset.UtcNow;
        return true;
    }

    private static void ClearDraft(PublishableEntity item)
    {
        item.DraftJson = null;
        item.DraftUpdatedAt = null;
    }

    private static T? DeserializeDraft<T>(string? value) where T : class
        => string.IsNullOrWhiteSpace(value) ? null : JsonSerializer.Deserialize<T>(value, DraftJsonOptions);

    private static JsonObject AdminJson(PublishableEntity item)
    {
        var node = JsonSerializer.SerializeToNode(item, item.GetType(), DraftJsonOptions)?.AsObject() ?? [];
        node.Remove("draftJson");
        node.Remove("draftUpdatedAt");
        if (DeserializeDraft<JsonObject>(item.DraftJson) is { } draft)
        {
            foreach (var property in draft)
            {
                node[property.Key] = property.Value?.DeepClone();
            }
            node["status"] = PublishStatus.Draft.ToString();
            node["hasPublishedVersion"] = true;
        }
        return node;
    }

    private static void Apply(ContentItem item, ContentRequest request) { item.Slug = EntitySlug(request.Slug, request.TitleEn, request.TitleAr, item.Id); item.Type = request.Type; item.CategoryId = request.CategoryId; item.TitleAr = (request.TitleAr ?? string.Empty).Trim(); item.TitleEn = (request.TitleEn ?? string.Empty).Trim(); item.SummaryAr = (request.SummaryAr ?? string.Empty).Trim(); item.SummaryEn = (request.SummaryEn ?? string.Empty).Trim(); item.BodyAr = (request.BodyAr ?? string.Empty).Trim(); item.BodyEn = (request.BodyEn ?? string.Empty).Trim(); item.OutcomesJson = JsonSerializer.Serialize(request.Outcomes ?? []); item.CoverMediaUrl = UrlSafety.Normalize(request.Image); item.ResourceUrl = UrlSafety.Normalize(request.ResourceUrl); item.EventDate = request.Date; item.Instructor = request.Instructor?.Trim(); item.CourseKey = request.CourseKey?.Trim(); item.DurationMinutes = request.DurationMinutes; item.Status = request.Status; item.UpdatedAt = DateTimeOffset.UtcNow; item.PublishedAt = request.Status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt; }
    private static void Apply(TeamMember item, TeamRequest request) { item.Slug = EntitySlug(request.Slug, request.NameEn, request.NameAr, item.Id); item.DisplayOrder = request.DisplayOrder; item.NameAr = (request.NameAr ?? string.Empty).Trim(); item.NameEn = (request.NameEn ?? string.Empty).Trim(); item.RoleAr = (request.RoleAr ?? string.Empty).Trim(); item.RoleEn = (request.RoleEn ?? string.Empty).Trim(); item.SummaryAr = (request.SummaryAr ?? string.Empty).Trim(); item.SummaryEn = (request.SummaryEn ?? string.Empty).Trim(); item.BodyAr = (request.BodyAr ?? string.Empty).Trim(); item.BodyEn = (request.BodyEn ?? string.Empty).Trim(); item.QuoteAr = request.QuoteAr?.Trim(); item.QuoteEn = request.QuoteEn?.Trim(); item.ImageUrl = UrlSafety.Normalize(request.Image); item.ProfessionalLinksJson = JsonSerializer.Serialize((request.ProfessionalLinks ?? []).Where(x => !string.IsNullOrWhiteSpace(x)).Select(UrlSafety.Normalize).Where(x => x is not null).ToArray()); item.Status = request.Status; item.UpdatedAt = DateTimeOffset.UtcNow; item.PublishedAt = request.Status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt; }
    private static void Apply(NewsItem item, NewsRequest request) { item.Slug = EntitySlug(request.Slug, request.TitleEn, request.TitleAr, item.Id); item.TitleAr = (request.TitleAr ?? string.Empty).Trim(); item.TitleEn = (request.TitleEn ?? string.Empty).Trim(); item.SummaryAr = (request.SummaryAr ?? string.Empty).Trim(); item.SummaryEn = (request.SummaryEn ?? string.Empty).Trim(); item.BodyAr = (request.BodyAr ?? string.Empty).Trim(); item.BodyEn = (request.BodyEn ?? string.Empty).Trim(); item.Type = (request.Type ?? "announcement").Trim(); item.ImageUrl = UrlSafety.Normalize(request.Image); item.ExternalUrl = UrlSafety.Normalize(request.ExternalUrl); item.EventDate = request.Date; item.Status = request.Status; item.UpdatedAt = DateTimeOffset.UtcNow; item.PublishedAt = request.Status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt; }
    private static void Apply(StoryItem item, StoryRequest request) { item.Slug = EntitySlug(request.Slug, request.TitleEn, request.TitleAr, item.Id); item.TitleAr = (request.TitleAr ?? string.Empty).Trim(); item.TitleEn = (request.TitleEn ?? string.Empty).Trim(); item.SummaryAr = (request.SummaryAr ?? string.Empty).Trim(); item.SummaryEn = (request.SummaryEn ?? string.Empty).Trim(); item.BodyAr = (request.BodyAr ?? string.Empty).Trim(); item.BodyEn = (request.BodyEn ?? string.Empty).Trim(); item.ImageUrl = UrlSafety.Normalize(request.Image); item.ExternalUrl = UrlSafety.Normalize(request.ExternalUrl); item.ConsentReference = request.ConsentReference?.Trim(); item.Status = request.Status; item.UpdatedAt = DateTimeOffset.UtcNow; item.PublishedAt = request.Status == PublishStatus.Published ? item.PublishedAt ?? DateTimeOffset.UtcNow : item.PublishedAt; }
    private async Task<string> NextAvailableTeamSlug(string baseSlug, CancellationToken ct)
    {
        for (var suffix = 2; suffix <= 1000; suffix++)
        {
            var candidate = $"{baseSlug}-{suffix}";
            if (!await db.TeamMembers.AnyAsync(x => x.Slug == candidate, ct))
            {
                return candidate;
            }
        }
        return $"{baseSlug}-{Guid.NewGuid():N}";
    }
    private static string NormalizeSlug(string? value) => value?.Trim().ToLowerInvariant() ?? string.Empty;
    private static string EntitySlug(string? requested, string fallbackEn, string fallbackAr, Guid id)
    {
        var source = string.IsNullOrWhiteSpace(requested) ? (string.IsNullOrWhiteSpace(fallbackEn) ? fallbackAr : fallbackEn) : requested;
        var slug = new string(source.Trim().ToLowerInvariant().Select(c => char.IsLetterOrDigit(c) || c is '-' or '_' ? c : char.IsWhiteSpace(c) ? '-' : '\0').Where(c => c != '\0').ToArray());
        while (slug.Contains("--", StringComparison.Ordinal))
        {
            slug = slug.Replace("--", "-", StringComparison.Ordinal);
        }
        slug = slug.Trim('-', '_');
        return string.IsNullOrWhiteSpace(slug) ? $"item-{id:N}" : slug[..Math.Min(slug.Length, 160)];
    }
    private static BadRequestObjectResult InvalidUrls() => new(new ProblemDetails { Title = "Only http(s) URLs or safe site paths are allowed.", Status = StatusCodes.Status400BadRequest });
    private static bool ValidContentUrls(ContentRequest request) => UrlSafety.IsAllowed(request.Image) && UrlSafety.IsAllowed(request.ResourceUrl);
    private static bool ValidTeamUrls(TeamRequest request) => UrlSafety.IsAllowed(request.Image) && UrlSafety.AreAllowed(request.ProfessionalLinks);
    private static bool ValidNewsUrls(NewsRequest request) => UrlSafety.IsAllowed(request.Image) && UrlSafety.IsAllowed(request.ExternalUrl);
    private static bool ValidStoryUrls(StoryRequest request) => UrlSafety.IsAllowed(request.Image) && UrlSafety.IsAllowed(request.ExternalUrl);
    private static string Escape(string? value)
    {
        var text = value ?? string.Empty;
        var visible = text.TrimStart();
        if (visible.Length > 0 && "=+-@".Contains(visible[0], StringComparison.Ordinal))
        {
            text = "'" + text;
        }
        return "\"" + text.Replace("\"", "\"\"") + "\"";
    }
}
