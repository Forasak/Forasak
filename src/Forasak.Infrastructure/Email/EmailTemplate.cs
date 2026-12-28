using System.Net;
using System.Text;

namespace Forasak.Infrastructure.Email;

public static class EmailTemplate
{
    private const string LeaveSlot = "<!--FORASAK_LEAVE-->";
    private static string H(string value) => WebUtility.HtmlEncode(value);

    public static string WithUnsubscribe(string html, string url)
    {
        var link = $"<div dir='rtl' style='font-size:13px;text-align:center;color:#D1D7E0;margin-bottom:22px'>لو مش حابب توصلك رسائلنا تقدر تلغي الاشتراك من <a href='{H(url)}' style='color:#2BC2AF;font-weight:bold'>هنا</a></div>";
        return html.Contains(LeaveSlot, StringComparison.Ordinal) ? html.Replace(LeaveSlot, link) : html + link;
    }

    public static (string Html, string Text) Welcome(string email, string? brandImageUrl, string? publicSiteUrl)
    {
        const string title = "أهلًا بك في مجتمع فُرَصَك";
        const string message = "هنبعت لك الفرص الجديدة والجلسات والأدلة اللي تساعدك تختار خطوتك الجاية.";
        var body = $"@{title}\n#شكرًا لاشتراكك معنا\n{message}";
        if (SafeLink(publicSiteUrl)) { body += $"\n[button: استكشف فرصك | {publicSiteUrl}]"; }
        body += "\n~~\nفريق فُرَصَك";
        return (Card(title, Format(body)), $"{title}\n\n{message}\n{(SafeLink(publicSiteUrl) ? publicSiteUrl : "")}\nفريق فُرَصَك");
    }

    public static (string Html, string Text) Broadcast(string body, string? brandImageUrl, string? publicSiteUrl, string subject = "فُرَصَك")
        => (Card(subject, Format(body)), body);

    public static string Inquiry(string name, string email, string? subject, string message, string kind)
        => Card(subject ?? kind, $"<h2 style='color:#1B263B'>{H(subject ?? kind)}</h2><p>{H(name)} · <span dir='ltr'>{H(email)}</span></p><p style='line-height:1.9'>{H(message).ReplaceLineEndings("<br>")}</p>");

    private static bool SafeLink(string? value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var url) && url.Scheme is "https" or "http" && url.UserInfo.Length == 0;

    private static string Format(string body)
    {
        var html = new StringBuilder();
        var signoff = false;
        foreach (var raw in body.ReplaceLineEndings("\n").Split('\n'))
        {
            var line = raw.Trim();
            if (line.Length == 0) { continue; }
            if (line == "~~") { signoff = true; continue; }
            if (line.StartsWith("[button:", StringComparison.Ordinal) && line.EndsWith(']'))
            {
                var parts = line[8..^1].Split('|', 2, StringSplitOptions.TrimEntries);
                if (parts.Length == 2 && SafeLink(parts[1]))
                {
                    html.Append(System.Globalization.CultureInfo.InvariantCulture, $"<table width='100%' cellpadding='0' cellspacing='0' style='margin:24px 0;background:#fffefb;border:1px solid #eee'><tr><td align='center' style='padding:24px'><a href='{H(parts[1])}' style='display:inline-block;background:#DA6464;color:white;font-weight:bold;border-radius:50px;padding:14px 34px;text-decoration:none'>{H(parts[0])}</a></td></tr></table>");
                    continue;
                }
            }
            var style = signoff ? "font-weight:bold;color:#1B263B" : line[0] switch
            {
                '@' => "font-size:22px;font-weight:bold;color:#2BC2AF",
                '#' => "background:#fdf1dc;border-right:6px solid #f7ad3c;font-size:18px;font-weight:bold;padding:12px",
                '>' => "border-right:4px solid #f7ad3c;padding:8px 16px;font-weight:bold;color:#1B263B",
                '!' when line.StartsWith("!!", StringComparison.Ordinal) => "background:#fff8f8;color:#DA6464;font-weight:bold;padding:14px",
                '-' when line.StartsWith("--", StringComparison.Ordinal) => "color:#666;font-size:14px",
                _ => "font-size:16px;color:#070000"
            };
            var offset = signoff ? 0 : line[0] is '@' or '#' or '>' ? 1 :
                line.StartsWith("!!", StringComparison.Ordinal) || line.StartsWith("--", StringComparison.Ordinal) ? 2 : 0;
            html.Append(System.Globalization.CultureInfo.InvariantCulture, $"<div style='line-height:1.9;margin:14px 0;{style}'>{H(line[offset..].Trim())}</div>");
        }
        return html.ToString();
    }

    private static string Card(string subject, string body) => $"""
<!DOCTYPE html>
<html dir="rtl" lang="ar" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{H(subject)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; direction: rtl; text-align: right; font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif;">
  <!-- Outer Table Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4" style="background-color: #f4f4f4; margin: 0; padding: 24px 8px 36px 8px; direction: rtl; text-align: right;">
    <tr>
      <td align="center" valign="top">
        <!-- Main Card (Max-width 600px) -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; border-collapse: separate;">

          <!-- Header -->
          <tr>
            <td align="center" bgcolor="#1B263B" style="background-color: #1B263B; padding: 32px 20px; text-align: center; border-bottom: 4px solid #2BC2AF;">
              <div style="font-size: 28px; font-weight: bold; color: #ffffff; line-height: 1.3; font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif;">
                فُرَصَك
              </div>
              <div style="font-size: 14px; color: #ffffff; line-height: 1.5; margin-top: 8px; font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif;">
                بُناةُ الجسرِ ورفقاءُ السير
              </div>
            </td>
          </tr>

          <!-- Content Area -->
          <tr>
            <td style="padding: 32px 24px; background-color: #ffffff; direction: rtl; text-align: right; font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif;">
              {body}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" bgcolor="#1B263B" style="background-color: #1B263B; padding: 32px 20px; text-align: center; color: #ffffff; direction: rtl; font-family: 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif;">
              <div style="font-size: 18px; font-weight: bold; color: #ffffff; margin-bottom: 6px;">
                فُرَصَك
              </div>
              <div style="font-size: 13px; color: #D1D7E0; margin-bottom: 18px;">
                بُناةُ الجسرِ ورفقاءُ السير
              </div>

              <!-- Social Media Links -->
              <div style="font-size: 14px; margin-bottom: 22px;">
                <a href="https://www.facebook.com/profile.php?id=100086433275222" target="_blank" style="color: #2BC2AF; font-weight: bold; text-decoration: none;">فيسبوك</a>
                <span style="color: #D1D7E0; margin: 0 8px;">|</span>
                <a href="https://www.linkedin.com/company/%D9%81%D8%B1%D8%B5%D9%83-forasak/posts/" target="_blank" style="color: #2BC2AF; font-weight: bold; text-decoration: none;">لينكد إن</a>
                <span style="color: #D1D7E0; margin: 0 8px;">|</span>
                <a href="https://www.instagram.com/forasak/" target="_blank" style="color: #2BC2AF; font-weight: bold; text-decoration: none;">إنستغرام</a>
              </div>

              <!--FORASAK_LEAVE-->
              <!-- Divider -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 16px 0;">
                <tr>
                  <td style="border-top: 1px solid #2e3d59; font-size: 1px; line-height: 1px;">&nbsp;</td>
                </tr>
              </table>

              <!-- Copyright -->
              <div style="font-size: 12px; color: #D1D7E0;">
                جميع الحقوق محفوظة © فُرَصَك {DateTime.UtcNow.Year}
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
""";
}
