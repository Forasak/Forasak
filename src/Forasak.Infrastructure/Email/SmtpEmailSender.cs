using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Forasak.Infrastructure.Email;

public interface IEmailSender
{
    public bool IsConfigured { get; }
    public Task SendInquiryAsync(string name, string email, string? subject, string message, string kind, CancellationToken cancellationToken);
    public Task SendMessageAsync(string recipient, string subject, string htmlBody, string textBody, CancellationToken cancellationToken);
}

public sealed class EmailNotConfiguredException : InvalidOperationException
{
    public EmailNotConfiguredException() : base("Email delivery is not configured for this environment.") { }
}

public sealed class SmtpEmailSender(IConfiguration configuration, ILogger<SmtpEmailSender> logger) : IEmailSender
{
    private static readonly Action<ILogger, string, Exception?> DeliveryFailed = LoggerMessage.Define<string>(LogLevel.Warning, new EventId(4201, "InquiryEmailDeliveryFailed"), "Inquiry email delivery failed for kind {Kind}.");
    private string? Host => configuration["Email:Host"];
    private int Port => int.TryParse(configuration["Email:Port"], out var value) ? value : 587;
    private string? Username => configuration["Email:Username"];
    private string? Password => configuration["Email:Password"];
    private string? From => configuration["Email:FromAddress"];
    private string? To => configuration["Email:ToAddress"];
    private bool SmtpConfigured => !string.IsNullOrWhiteSpace(Host) && !string.IsNullOrWhiteSpace(Username) && !string.IsNullOrWhiteSpace(Password) && IsSafeAddress(From);
    public bool IsConfigured => SmtpConfigured && IsSafeAddress(To);

    public async Task SendInquiryAsync(string name, string email, string? subject, string message, string kind, CancellationToken cancellationToken)
    {
        if (!IsConfigured)
        {
            throw new EmailNotConfiguredException();
        }
        if (ContainsHeaderBreak(subject) || ContainsHeaderBreak(name) || ContainsHeaderBreak(email))
        {
            throw new InvalidOperationException("Email header values are invalid.");
        }
        cancellationToken.ThrowIfCancellationRequested();
        using var mail = new MailMessage(new MailAddress(From!), new MailAddress(To!))
        {
            Subject = $"Forasak {kind} inquiry{(string.IsNullOrWhiteSpace(subject) ? string.Empty : $": {subject.Trim()}")}",
            Body = $"Name / الاسم: {name}\nEmail / البريد: {email}\nType / النوع: {kind}\n\n{message}",
            IsBodyHtml = false
        };
        mail.ReplyToList.Add(new MailAddress(email));
        using var smtp = new SmtpClient(Host, Port)
        {
            EnableSsl = !string.Equals(configuration["Email:UseSsl"], "false", StringComparison.OrdinalIgnoreCase),
            Credentials = new NetworkCredential(Username, Password),
            DeliveryMethod = SmtpDeliveryMethod.Network
        };
        try
        {
            await smtp.SendMailAsync(mail, cancellationToken);
        }
        catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
        {
            DeliveryFailed(logger, kind, exception);
            throw;
        }
    }

    public async Task SendMessageAsync(string recipient, string subject, string htmlBody, string textBody, CancellationToken cancellationToken)
    {
        if (!SmtpConfigured || !IsSafeAddress(recipient) || ContainsHeaderBreak(subject))
        {
            throw new EmailNotConfiguredException();
        }

        cancellationToken.ThrowIfCancellationRequested();
        using var mail = new MailMessage(new MailAddress(From!), new MailAddress(recipient))
        {
            Subject = subject.Trim(),
            Body = textBody,
            IsBodyHtml = false,
        };
        var view = AlternateView.CreateAlternateViewFromString(htmlBody, System.Text.Encoding.UTF8, "text/html");
        mail.AlternateViews.Add(view);
        if (htmlBody.Contains("cid:forasak-logo", StringComparison.Ordinal))
        {
            var logo = typeof(SmtpEmailSender).Assembly.GetManifestResourceStream("Forasak.logo.webp")!;
            view.LinkedResources.Add(new LinkedResource(logo, "image/webp") { ContentId = "forasak-logo" });
        }
        using var smtp = new SmtpClient(Host, Port)
        {
            EnableSsl = !string.Equals(configuration["Email:UseSsl"], "false", StringComparison.OrdinalIgnoreCase),
            Credentials = new NetworkCredential(Username, Password),
            DeliveryMethod = SmtpDeliveryMethod.Network,
        };
        try
        {
            await smtp.SendMailAsync(mail, cancellationToken);
        }
        catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
        {
            DeliveryFailed(logger, "campaign", exception);
            throw;
        }
    }

    private static bool IsSafeAddress(string? value) => !string.IsNullOrWhiteSpace(value) && !ContainsHeaderBreak(value) && MailAddress.TryCreate(value, out _);
    private static bool ContainsHeaderBreak(string? value) => value?.Contains('\r') == true || value?.Contains('\n') == true;
}
