using System.Net.Mail;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Email;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Controllers;
using Forasak.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Forasak.UnitTests;

public sealed class EngagementControllerTests
{
    [Fact]
    public async Task InquiryPersistsAndReportsNotConfiguredWithoutRetrying()
    {
        await using var db = NewDb();
        var sender = new FakeEmailSender { Exception = new EmailNotConfiguredException() };
        var result = await NewController(db, sender).Inquiry(Request(), CancellationToken.None);

        var response = Assert.IsType<ObjectResult>(result);
        Assert.Equal(503, response.StatusCode);
        Assert.Equal(1, sender.Attempts);
        var inquiry = await db.Inquiries.SingleAsync();
        Assert.Equal("NotConfigured", inquiry.EmailDeliveryStatus);
        Assert.Equal(1, inquiry.EmailDeliveryAttempts);
    }

    [Fact]
    public async Task InquiryRetriesTransientFailureAndRecordsSent()
    {
        await using var db = NewDb();
        var sender = new FakeEmailSender { FailuresBeforeSuccess = 1 };
        var result = await NewController(db, sender).Inquiry(Request(), CancellationToken.None);

        Assert.IsType<OkObjectResult>(result);
        Assert.Equal(2, sender.Attempts);
        Assert.Single(sender.DeliveryIds);
        var inquiry = await db.Inquiries.SingleAsync();
        Assert.Equal("Sent", inquiry.EmailDeliveryStatus);
        Assert.Equal(2, inquiry.EmailDeliveryAttempts);
    }

    [Fact]
    public async Task InquiryReportsGatewayFailureAfterRetryBudgetIsExhausted()
    {
        await using var db = NewDb();
        var sender = new FakeEmailSender { Exception = new SmtpException(SmtpStatusCode.GeneralFailure) };
        var result = await NewController(db, sender).Inquiry(Request(), CancellationToken.None);

        var response = Assert.IsType<ObjectResult>(result);
        Assert.Equal(502, response.StatusCode);
        Assert.Equal(2, sender.Attempts);
        Assert.Single(sender.DeliveryIds);
        var inquiry = await db.Inquiries.SingleAsync();
        Assert.Equal("Failed", inquiry.EmailDeliveryStatus);
        Assert.Equal(2, inquiry.EmailDeliveryAttempts);
    }

    [Fact]
    public async Task AmbiguousReceiptIsKeptForReviewWithoutResending()
    {
        await using var db = NewDb();
        var sender = new FakeEmailSender { Exception = new DeliveryUncertainException() };
        var result = await NewController(db, sender).Inquiry(Request(), CancellationToken.None);
        Assert.IsType<AcceptedResult>(result);
        Assert.Equal(1, sender.Attempts);
        Assert.Equal("Review", (await db.Inquiries.SingleAsync()).EmailDeliveryStatus);
    }

    private static EngagementController NewController(ForasakDbContext db, FakeEmailSender sender)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Email:RetryCount"] = "1",
            ["Email:RetryDelayMilliseconds"] = "0",
        }).Build();
        return new EngagementController(db, sender, configuration);
    }

    private static InquiryRequest Request() => new()
    {
        Name = "Release verification",
        Email = "release@example.invalid",
        Subject = "Delivery state",
        Message = "A uniquely identified inquiry for the delivery-state test.",
        Kind = InquiryKind.Contact,
    };

    private static ForasakDbContext NewDb() => new(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private sealed class FakeEmailSender : IEmailSender
    {
        public HashSet<string> DeliveryIds { get; } = [];
        public int Attempts { get; private set; }
        public int FailuresBeforeSuccess { get; init; }
        public Exception? Exception { get; init; }
        public bool IsConfigured => true;

        public Task SendInquiryAsync(string deliveryId, string name, string email, string? subject, string message, string kind, CancellationToken cancellationToken)
        {
            DeliveryIds.Add(deliveryId);
            Attempts++;
            if (Exception is not null && (FailuresBeforeSuccess == 0 || Attempts > FailuresBeforeSuccess))
            {
                throw Exception;
            }
            if (Attempts <= FailuresBeforeSuccess)
            {
                throw new SmtpException(SmtpStatusCode.GeneralFailure);
            }
            return Task.CompletedTask;
        }

        public Task SendMessageAsync(string deliveryId, string recipient, string subject, string htmlBody, string textBody, CancellationToken cancellationToken, string? unsubscribe = null)
        {
            DeliveryIds.Add(deliveryId);
            Attempts++;
            return Task.CompletedTask;
        }
    }
}
