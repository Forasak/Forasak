using Forasak.Web.Operations;
using System.Net.Mail;
using Forasak.Infrastructure.Email;
using Forasak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web;

public sealed partial class WelcomeWorker(Services.SubscriptionLinks links, IServiceScopeFactory scopes, IConfiguration configuration, ILogger<WelcomeWorker> logger) : BackgroundService
{
    [LoggerMessage(4202, LogLevel.Warning, "Welcome delivery deferred. Attempt {Attempt}. Failure {Reason}.")]
    private partial void Deferred(int attempt, string reason);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var idleSeconds = 2;
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(idleSeconds));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                var hadWork = await SendDueAsync(scope.ServiceProvider.GetRequiredService<ForasakDbContext>(),
                    scope.ServiceProvider.GetRequiredService<IEmailSender>(), stoppingToken);
                idleSeconds = hadWork ? 2 : Math.Min(30, idleSeconds * 2);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                Deferred(0, ex.GetType().Name);
                idleSeconds = Math.Min(60, idleSeconds * 2);
            }
            timer.Period = TimeSpan.FromSeconds(idleSeconds);
        }
    }

    private async Task<bool> SendDueAsync(ForasakDbContext db, IEmailSender sender, CancellationToken ct)
    {
        if (!sender.IsConfigured) { return false; }
        var pending = db.Inquiries.Where(x => x.EmailDeliveryStatus == "AwaitingSender");
        var itemToSend = await pending.AsNoTracking().OrderBy(x => x.Id).FirstOrDefaultAsync(ct);
        if (itemToSend != null && await pending.Where(x => x.Id == itemToSend.Id)
            .ExecuteUpdateAsync(u => u.SetProperty(x => x.EmailDeliveryStatus, "Sending")
                .SetProperty(x => x.EmailLastAttemptAt, DateTimeOffset.UtcNow)
                .SetProperty(x => x.EmailDeliveryAttempts, x => x.EmailDeliveryAttempts + 1), ct) == 1)
        {
            using var inquirySpan = Telemetry.Source.StartActivity("mail.inquiry");
            var status = "Sent";
            try
            {
                await sender.SendInquiryAsync($"inquiry-{itemToSend.Id:N}", itemToSend.Name, itemToSend.Email, itemToSend.Subject,
                    itemToSend.Message, itemToSend.Kind.ToString(), ct);
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                Deferred(1, ex.GetType().Name);
                status = ex is DeliveryUncertainException ? "Review" : "Failed";
            }
            Telemetry.Mail.Add(1, new KeyValuePair<string, object?>("outcome", status));
            await db.Inquiries.Where(x => x.Id == itemToSend.Id && x.EmailDeliveryStatus == "Sending")
                .ExecuteUpdateAsync(u => u.SetProperty(x => x.EmailDeliveryStatus, status), ct);
        }
        var batch = await db.Subscribers.AsNoTracking()
            .Where(x => x.UnsubscribedAt == null && x.WelcomeDueAt <= DateTimeOffset.UtcNow)
            .OrderBy(x => x.WelcomeDueAt).Take(10)
            .Select(x => new { x.Id, x.Email, x.WelcomeAttempts, x.ConsentedAt }).ToListAsync(ct);
        foreach (var item in batch)
        {
            // Lease a single delivery across instances. An interrupted send
            // becomes eligible again after the lease expires.
            var row = db.Subscribers.Where(x => x.Id == item.Id && x.ConsentedAt == item.ConsentedAt && x.UnsubscribedAt == null);
            var lease = DateTimeOffset.UtcNow.AddMinutes(2);
            var claimed = await row.Where(x => x.WelcomeDueAt <= DateTimeOffset.UtcNow)
                .ExecuteUpdateAsync(u => u.SetProperty(x => x.WelcomeDueAt, lease)
                    .SetProperty(x => x.WelcomeAttempts, x => x.WelcomeAttempts + 1), ct);
            if (claimed == 0) { continue; }
            using var welcomeSpan = Telemetry.Source.StartActivity("mail.welcome");
            var outcome = "Sent";
            DateTimeOffset? next = null;
            try
            {
                using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
                timeout.CancelAfter(TimeSpan.FromSeconds(30));
                var message = EmailTemplate.Welcome(item.Email, configuration["Email:BrandImageUrl"], configuration["Email:PublicSiteUrl"]);
                await sender.SendMessageAsync(FormattableString.Invariant($"welcome-{item.Id:N}-{item.ConsentedAt.UtcTicks}"), item.Email, "أهلًا بك في مجتمع فرصك | Welcome to Forasak", message.Html, message.Text, timeout.Token, links.Create(item.Id, item.ConsentedAt));
            }
            catch (Exception ex) when (!ct.IsCancellationRequested)
            {
                Deferred(item.WelcomeAttempts + 1, ex.GetType().Name);
                if (item.WelcomeAttempts < 7 && ex is not DeliveryUncertainException && ex is not SmtpFailedRecipientException { StatusCode: SmtpStatusCode.MailboxUnavailable })
                    { next = DateTimeOffset.UtcNow.AddSeconds(20 * Math.Pow(2, Math.Min(10, item.WelcomeAttempts))); }
                outcome = ex is DeliveryUncertainException ? "Review" : next is null ? "Exhausted" : "Retry";
            }
            Telemetry.Mail.Add(1, new KeyValuePair<string, object?>("outcome", outcome));
            await row.Where(x => x.WelcomeDueAt == lease).ExecuteUpdateAsync(u => u.SetProperty(x => x.WelcomeDueAt, next), ct);
        }
        return batch.Count != 0 || itemToSend != null;
    }
}
