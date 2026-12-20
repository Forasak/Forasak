using System.Net;

namespace Forasak.Infrastructure.Email;

public static class EmailTemplate
{
    public static (string Html, string Text) Welcome(string email, string? brandImageUrl, string? publicSiteUrl)
    {
        var safeEmail = WebUtility.HtmlEncode(email);
        var image = SafeImage(brandImageUrl);
        var site = SafeUrl(publicSiteUrl);
        var html = $"""
        <div dir="rtl" lang="ar" style="background:#f4fbf9;padding:32px;font-family:Arial,sans-serif;color:#1b263b">
          <div style="max-width:620px;margin:auto;background:#fff;border-radius:24px;overflow:hidden;border:1px solid #dbe8e5">
            <div style="background:#1b263b;padding:28px;text-align:center">{image}<div style="color:#32cbb8;font-size:20px;font-weight:700;margin-top:12px">بناة الجسر ورفقاء السير</div></div>
            <div style="padding:34px"><div style="color:#006b5f;font-weight:700">أهلًا بك في مجتمع فرصك</div><h1 style="color:#1b263b">شكرًا لاشتراكك معنا ✨</h1><p style="font-size:16px;line-height:1.9">سنرسل لك كل جديد من المحتوى والفرص والقصص التي تساعدك على اتخاذ خطوتك القادمة.</p><p style="font-size:13px;color:#627080">تم الاشتراك للبريد: {safeEmail}</p>{(site is null ? "" : $"<a href=\"{site}\" style=\"display:inline-block;background:#32cbb8;color:#1b263b;padding:13px 20px;border-radius:14px;text-decoration:none;font-weight:700\">زيارة موقع فرصك</a>")}</div>
          </div>
        </div>
        """;
        return (html, "أهلًا بك في مجتمع فرصك\n\nشكرًا لاشتراكك معنا. سنرسل لك كل جديد من المحتوى والفرص والقصص.\n\nالبريد المشترك: " + email);
    }

    public static (string Html, string Text) Broadcast(string body, string? brandImageUrl, string? publicSiteUrl)
    {
        var safeBody = WebUtility.HtmlEncode(body).Replace("\n", "<br />");
        var site = SafeUrl(publicSiteUrl);
        var image = SafeImage(brandImageUrl);
        var html = $"""
        <div dir="rtl" lang="ar" style="background:#f4fbf9;padding:32px;font-family:Arial,sans-serif;color:#1b263b"><div style="max-width:620px;margin:auto;background:#fff;border-radius:24px;overflow:hidden;border:1px solid #dbe8e5"><div style="background:#1b263b;padding:28px;text-align:center">{image}<div style="color:#32cbb8;font-size:20px;font-weight:700;margin-top:12px">بناة الجسر ورفقاء السير</div></div><div style="padding:34px;font-size:16px;line-height:2">{safeBody}{(site is null ? "" : $"<hr style=\"border:0;border-top:1px solid #dbe8e5;margin:24px 0\"/><a href=\"{site}\" style=\"color:#006b5f;font-weight:700\">زيارة موقع فرصك</a>")}</div></div></div>
        """;
        return (html, body);
    }

    private static string? SafeUrl(string? value) => Uri.TryCreate(value, UriKind.Absolute, out var uri) && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp) ? WebUtility.HtmlEncode(uri.ToString()) : null;
    private static string SafeImage(string? value) => SafeUrl(value) is { } url ? $"<img src=\"{url}\" alt=\"Forasak\" style=\"max-width:180px;max-height:72px;object-fit:contain\" />" : "<img src=\"cid:forasak-logo\" width=\"88\" height=\"88\" alt=\"Forasak\" />";
}
