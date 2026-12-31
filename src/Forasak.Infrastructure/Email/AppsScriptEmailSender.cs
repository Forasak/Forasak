using System.Net.Http.Json;
using System.Net.Mail;
using System.Text.Json;
using Microsoft.Extensions.Configuration;

namespace Forasak.Infrastructure.Email;

public sealed class DeliveryUncertainException : InvalidOperationException
{
    public DeliveryUncertainException() : base("Delivery needs operator review.") { }
}

// Dedicated MailApp deployment. Never send the key to a browser or to a sheet.
public sealed class AppsScriptEmailSender(HttpClient client, IConfiguration config) : IEmailSender
{
    private const string OfficialSender = "forasak.eg@gmail.com";
    private string? Inbox => config["Email:ToAddress"];
    private string? Key => config["Email:RelayKey"];
    private string? Endpoint => config["Email:OfficialRelayUrl"];
    public bool IsConfigured => Key is { Length: >= 32 } && MailAddress.TryCreate(Inbox, out _) &&
        Uri.TryCreate(Endpoint, UriKind.Absolute, out var uri) && uri.Scheme == "https" &&
        uri.Host == "script.google.com" && uri.AbsolutePath.StartsWith("/macros/s/", StringComparison.Ordinal) &&
        uri.AbsolutePath.EndsWith("/exec", StringComparison.Ordinal);

    public Task SendInquiryAsync(string deliveryId, string name, string email, string? subject, string message, string kind, CancellationToken cancellationToken)
        => DeliverAsync(deliveryId, Inbox, $"Forasak {kind} — {subject}", $"{name}\n{email}\n\n{message}", EmailTemplate.Inquiry(name, email, subject, message, kind), email, cancellationToken);

    public Task SendMessageAsync(string deliveryId, string recipient, string subject, string htmlBody, string textBody, CancellationToken cancellationToken, string? unsubscribe = null)
    {
        if (unsubscribe is not null)
        {
            textBody += "\n\nUnsubscribe: " + unsubscribe;
            htmlBody = EmailTemplate.WithUnsubscribe(htmlBody, unsubscribe);
        }
        return DeliverAsync(deliveryId, recipient, subject, textBody, htmlBody, null, cancellationToken);
    }

    private async Task DeliverAsync(string deliveryId, string? to, string subject, string body, string? htmlBody, string? replyTo, CancellationToken ct)
    {
        if (!IsConfigured || !MailAddress.TryCreate(to, out _) || subject.Contains('\r') || subject.Contains('\n'))
        {
            throw new EmailNotConfiguredException();
        }
        try
        {
            using var response = await client.PostAsJsonAsync(Endpoint, new { deliveryId, key = Key, recipient = to, subject, body, htmlBody, replyTo, sender = OfficialSender }, ct);
            response.EnsureSuccessStatusCode();
            var result = await response.Content.ReadFromJsonAsync<JsonElement>(ct);
            if (result.ValueKind == JsonValueKind.Object && result.TryGetProperty("review", out var review) && review.ValueKind == JsonValueKind.True)
            {
                throw new DeliveryUncertainException();
            }
            if (result.ValueKind == JsonValueKind.Object && result.TryGetProperty("retry", out var retry) && retry.ValueKind == JsonValueKind.True)
            {
                throw new SmtpException("Relay is busy.");
            }
            if (result.ValueKind != JsonValueKind.Object || !result.TryGetProperty("ok", out var ok) || ok.ValueKind != JsonValueKind.True)
            {
                throw new EmailNotConfiguredException();
            }
            if (!result.TryGetProperty("sender", out var sender) || !OfficialSender.Equals(sender.GetString(), StringComparison.OrdinalIgnoreCase))
            {
                throw new EmailNotConfiguredException();
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException || (ex is TaskCanceledException && !ct.IsCancellationRequested))
        {
            throw new SmtpException("MailApp delivery could not be verified.", ex);
        }
    }
}
