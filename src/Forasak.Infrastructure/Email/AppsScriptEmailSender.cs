using System.Net.Http.Json;
using System.Net.Mail;
using System.Text.Json;
using Microsoft.Extensions.Configuration;

namespace Forasak.Infrastructure.Email;

// Dedicated MailApp deployment. Never send the key to a browser or to a sheet.
public sealed class AppsScriptEmailSender(HttpClient client, IConfiguration config) : IEmailSender
{
    private string? Inbox => config["Email:ToAddress"];
    private string? Key => config["Email:RelayKey"];
    private string? Endpoint => config["Email:RelayUrl"];
    public bool IsConfigured => Key is { Length: >= 32 } && MailAddress.TryCreate(Inbox, out _) &&
        Uri.TryCreate(Endpoint, UriKind.Absolute, out var uri) && uri.Scheme == "https" &&
        uri.Host == "script.google.com" && uri.AbsolutePath.StartsWith("/macros/s/", StringComparison.Ordinal) &&
        uri.AbsolutePath.EndsWith("/exec", StringComparison.Ordinal);

    public Task SendInquiryAsync(string name, string email, string? subject, string message, string kind, CancellationToken cancellationToken)
        => DeliverAsync(Inbox, $"Forasak {kind} — {subject}", $"{name}\n{email}\n\n{message}", null, email, cancellationToken);

    public Task SendMessageAsync(string recipient, string subject, string htmlBody, string textBody, CancellationToken cancellationToken, string? unsubscribe = null)
    {
        if (unsubscribe is not null)
        {
            textBody += "\n\nUnsubscribe: " + unsubscribe;
            htmlBody += $"<p dir='rtl'><a href='{System.Net.WebUtility.HtmlEncode(unsubscribe)}'>إلغاء الاشتراك | Unsubscribe</a></p>";
        }
        return DeliverAsync(recipient, subject, textBody, htmlBody, null, cancellationToken);
    }

    private async Task DeliverAsync(string? to, string subject, string body, string? htmlBody, string? replyTo, CancellationToken ct)
    {
        if (!IsConfigured || !MailAddress.TryCreate(to, out _) || subject.Contains('\r') || subject.Contains('\n'))
        {
            throw new EmailNotConfiguredException();
        }
        try
        {
            using var response = await client.PostAsJsonAsync(Endpoint, new { key = Key, to, subject, body, htmlBody, replyTo }, ct);
            response.EnsureSuccessStatusCode();
            var result = await response.Content.ReadFromJsonAsync<JsonElement>(ct);
            if (result.ValueKind != JsonValueKind.Object || !result.TryGetProperty("ok", out var ok) || ok.ValueKind != JsonValueKind.True)
            {
                throw new SmtpException("MailApp rejected the request.");
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException || (ex is TaskCanceledException && !ct.IsCancellationRequested))
        {
            throw new SmtpException("MailApp delivery could not be verified.", ex);
        }
    }
}
