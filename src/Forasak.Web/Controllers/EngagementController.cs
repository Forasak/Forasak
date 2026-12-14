using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.RateLimiting;

namespace Forasak.Web.Controllers;

[ApiController, Route("api/v1"), EnableRateLimiting("public-write")]
public sealed class EngagementController(ForasakDbContext db) : ControllerBase
{
    [HttpPost("subscriptions")]
    public async Task<IActionResult> Subscribe(SubscriptionRequest request, CancellationToken ct)
    {
        if (!request.Consent)
        {
            return BadRequest(new ProblemDetails { Title = "Consent is required.", Status = 400 });
        }
        var email = request.Email.Trim().ToLowerInvariant();
        var existing = await db.Subscribers.SingleOrDefaultAsync(x => x.Email == email, ct);
        if (existing is null)
        {
            db.Subscribers.Add(new Subscriber { Email = email, AgeRange = request.AgeRange, StudyStatus = request.StudyStatus, DiscoverySource = request.DiscoverySource });
        }
        else if (existing.UnsubscribedAt is not null)
        {
            existing.UnsubscribedAt = null; existing.ConsentedAt = DateTimeOffset.UtcNow;
        }
        await db.SaveChangesAsync(ct);
        return Ok(new { subscribed = true });
    }

    [HttpPost("feedback")]
    public async Task<IActionResult> Feedback(FeedbackRequest request, CancellationToken ct)
    {
        db.FeedbackResponses.Add(new FeedbackResponse { Rating = request.Rating, Comment = string.IsNullOrWhiteSpace(request.Comment) ? null : request.Comment.Trim() });
        await db.SaveChangesAsync(ct);
        return Ok(new { recorded = true });
    }

    [HttpPost("inquiries")]
    public async Task<IActionResult> Inquiry(InquiryRequest request, CancellationToken ct)
    {
        db.Inquiries.Add(new Inquiry { Name = request.Name.Trim(), Email = request.Email.Trim(), Subject = request.Subject?.Trim(), Message = request.Message.Trim(), Kind = request.Kind });
        await db.SaveChangesAsync(ct);
        return Ok(new { recorded = true });
    }
}
