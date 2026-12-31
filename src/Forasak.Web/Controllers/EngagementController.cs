using Forasak.Web.Operations;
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
        // One atomic write per address. Repeated submissions cannot enqueue
        // another welcome unless a previously cancelled consent is renewed.
        var now = DateTimeOffset.UtcNow;
        await db.Database.ExecuteSqlInterpolatedAsync($"""
            INSERT INTO forasak."Subscribers" ("Id","Email","AgeRange","StudyStatus","DiscoverySource","ConsentedAt","WelcomeDueAt","WelcomeAttempts")
            VALUES ({Guid.NewGuid()},{email},{request.AgeRange},{request.StudyStatus},{request.DiscoverySource},{now},{now},0)
            ON CONFLICT ("Email") DO UPDATE SET "UnsubscribedAt"=NULL, "ConsentedAt"=EXCLUDED."ConsentedAt",
                "WelcomeDueAt"=EXCLUDED."WelcomeDueAt", "WelcomeAttempts"=0,
                "AgeRange"=EXCLUDED."AgeRange", "StudyStatus"=EXCLUDED."StudyStatus", "DiscoverySource"=EXCLUDED."DiscoverySource"
            WHERE "Subscribers"."UnsubscribedAt" IS NOT NULL
            """, ct);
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
            subscriber.WelcomeDueAt = null;
            await db.SaveChangesAsync(ct);
        }

        // Keep the response non-enumerating: an unknown address receives the same result.
        return Ok(new { unsubscribed = true });
    }

    [HttpPost("feedback")]
    public async Task<IActionResult> Feedback(FeedbackRequest request, CancellationToken ct)
    {
        db.FeedbackResponses.Add(new FeedbackResponse { Name = string.IsNullOrWhiteSpace(request.Name) ? null : request.Name.Trim(), Rating = request.Rating, Comment = string.IsNullOrWhiteSpace(request.Comment) ? null : request.Comment.Trim() });
        await db.SaveChangesAsync(ct);
        return Ok(new { recorded = true });
    }

    [HttpPost("inquiries")]
    public async Task<IActionResult> Inquiry(InquiryRequest request, CancellationToken ct)
    {
        var inquiry = new Inquiry { Name = request.Name.Trim(), Email = request.Email.Trim(), Subject = request.Subject?.Trim(), Message = request.Message.Trim(), Kind = request.Kind };
        db.Inquiries.Add(inquiry);
        if (emailSender is AppsScriptEmailSender && !emailSender.IsConfigured)
        {
            inquiry.EmailDeliveryStatus = "AwaitingSender";
            await db.SaveChangesAsync(ct);
            return Accepted(new { recorded = true, delivery = "pending" });
        }
        await db.SaveChangesAsync(ct);
        var retryCount = int.TryParse(configuration["Email:RetryCount"], out var configuredRetries) ? Math.Clamp(configuredRetries, 0, 2) : 1;
        var retryDelay = int.TryParse(configuration["Email:RetryDelayMilliseconds"], out var configuredDelay) ? Math.Clamp(configuredDelay, 0, 2000) : 250;
        for (var attempt = 1; attempt <= retryCount + 1; attempt++)
        {
            inquiry.EmailDeliveryAttempts = attempt;
            inquiry.EmailLastAttemptAt = DateTimeOffset.UtcNow;
            try
            {
                await emailSender.SendInquiryAsync($"inquiry-{inquiry.Id:N}", inquiry.Name, inquiry.Email, inquiry.Subject, inquiry.Message, inquiry.Kind.ToString(), ct);
                inquiry.EmailDeliveryStatus = "Sent";
                await db.SaveChangesAsync(ct);
                return Ok(new { recorded = true, delivery = "sent", deliveryAttempts = attempt });
            }
            catch (DeliveryUncertainException)
            {
                inquiry.EmailDeliveryStatus = "Review";
                await db.SaveChangesAsync(ct);
                return Accepted(new { recorded = true, delivery = "pending" });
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
            finally
            {
                Telemetry.Mail.Add(1, new KeyValuePair<string, object?>("outcome", inquiry.EmailDeliveryStatus));
            }
        }
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status502BadGateway, new ProblemDetails { Title = "Inquiry recorded, but email delivery is temporarily unavailable.", Status = 502 });
    }
}
