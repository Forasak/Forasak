using System.Net.Mail;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Infrastructure.Email;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.RateLimiting;

namespace Forasak.Web.Controllers;

[ApiController, Route("api/v1"), EnableRateLimiting("public-write")]
public sealed class EngagementController(ForasakDbContext db, IEmailSender emailSender, IConfiguration configuration) : ControllerBase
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
        var shouldSendWelcome = existing is null || existing.UnsubscribedAt is not null;
        if (existing is null)
        {
            db.Subscribers.Add(new Subscriber { Email = email, AgeRange = request.AgeRange, StudyStatus = request.StudyStatus, DiscoverySource = request.DiscoverySource });
        }
        else if (existing.UnsubscribedAt is not null)
        {
            existing.UnsubscribedAt = null; existing.ConsentedAt = DateTimeOffset.UtcNow;
        }
        await db.SaveChangesAsync(ct);
        if (shouldSendWelcome)
        {
            var template = EmailTemplate.Welcome(email, configuration["Email:BrandImageUrl"], configuration["Email:PublicSiteUrl"]);
            try
            {
                await emailSender.SendMessageAsync(email, "أهلًا بك في مجتمع فرصك | Welcome to Forasak", template.Html, template.Text, ct);
            }
            catch (EmailNotConfiguredException exception)
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Subscription saved, but welcome email delivery is not configured.", Detail = exception.Message, Status = 503 });
            }
            catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new ProblemDetails { Title = "Subscription saved, but the welcome email could not be delivered.", Detail = exception.Message, Status = 502 });
            }
        }
        return Ok(new { subscribed = true });
    }

    [HttpPost("subscriptions/unsubscribe")]
    public async Task<IActionResult> Unsubscribe(UnsubscribeRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var subscriber = await db.Subscribers.SingleOrDefaultAsync(x => x.Email == email, ct);
        if (subscriber is not null && subscriber.UnsubscribedAt is null)
        {
            subscriber.UnsubscribedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
        }

        // Keep the response non-enumerating: an unknown address receives the same result.
        return Ok(new { unsubscribed = true });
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
        var inquiry = new Inquiry { Name = request.Name.Trim(), Email = request.Email.Trim(), Subject = request.Subject?.Trim(), Message = request.Message.Trim(), Kind = request.Kind };
        db.Inquiries.Add(inquiry);
        await db.SaveChangesAsync(ct);
        var retryCount = int.TryParse(configuration["Email:RetryCount"], out var configuredRetries) ? Math.Clamp(configuredRetries, 0, 2) : 1;
        var retryDelay = int.TryParse(configuration["Email:RetryDelayMilliseconds"], out var configuredDelay) ? Math.Clamp(configuredDelay, 0, 2000) : 250;
        for (var attempt = 1; attempt <= retryCount + 1; attempt++)
        {
            inquiry.EmailDeliveryAttempts = attempt;
            inquiry.EmailLastAttemptAt = DateTimeOffset.UtcNow;
            try
            {
                await emailSender.SendInquiryAsync(inquiry.Name, inquiry.Email, inquiry.Subject, inquiry.Message, inquiry.Kind.ToString(), ct);
                inquiry.EmailDeliveryStatus = "Sent";
                await db.SaveChangesAsync(ct);
                return Ok(new { recorded = true, delivery = "sent", deliveryAttempts = attempt });
            }
            catch (EmailNotConfiguredException exception)
            {
                inquiry.EmailDeliveryStatus = "NotConfigured";
                await db.SaveChangesAsync(ct);
                return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Inquiry recorded, but email delivery is not configured.", Detail = exception.Message, Status = 503 });
            }
            catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
            {
                _ = exception;
                inquiry.EmailDeliveryStatus = "Failed";
                if (attempt <= retryCount && retryDelay > 0)
                {
                    await Task.Delay(retryDelay, ct);
                }
            }
        }
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status502BadGateway, new ProblemDetails { Title = "Inquiry recorded, but email delivery is temporarily unavailable.", Status = 502 });
    }
}
