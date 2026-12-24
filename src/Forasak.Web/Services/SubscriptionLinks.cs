using Forasak.Infrastructure.Persistence;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text.Json;

namespace Forasak.Web.Services;

public sealed class SubscriptionLinks(IDataProtectionProvider keys, IConfiguration config)
{
    private readonly IDataProtector protector = keys.CreateProtector("Forasak.Unsubscribe.v1");
    internal sealed record Consent(Guid Id, DateTimeOffset At);
    public string Create(Guid id, DateTimeOffset at)
    {
        var origin = config["Email:PublicApiUrl"];
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || (uri.Scheme != "https" && !uri.IsLoopback))
        {
            throw new InvalidOperationException("Set Email:PublicApiUrl to the HTTPS API origin.");
        }
        return uri.GetLeftPart(UriPartial.Authority) + "/api/v1/leave/" + protector.Protect(JsonSerializer.Serialize(new Consent(id, at)));
    }
    internal Consent? Read(string token)
    {
        try { return JsonSerializer.Deserialize<Consent>(protector.Unprotect(token)); }
        catch (CryptographicException) { return null; }
    }
}

[ApiController, Route("api/v1/leave/{token}")]
public sealed class LeaveController(SubscriptionLinks links, ForasakDbContext db) : ControllerBase
{
    [HttpGet]
    public IActionResult Confirm(string token)
    {
        if (links.Read(token) is null) { return BadRequest(); }
        return Content("<!doctype html><html lang='ar' dir='rtl'><meta charset='utf-8'><meta name='viewport' content='width=device-width'><title>فرصك</title><form method='post'><button type='submit'>تأكيد إلغاء الاشتراك في نشرة فرصك</button></form></html>", "text/html; charset=utf-8");
    }

    [HttpPost]
    public async Task<IActionResult> Leave(string token, CancellationToken ct)
    {
        var consent = links.Read(token);
        if (consent is null) { return BadRequest(); }
        await db.Subscribers.Where(x => x.Id == consent.Id && x.ConsentedAt == consent.At && x.UnsubscribedAt == null)
            .ExecuteUpdateAsync(u => u.SetProperty(x => x.UnsubscribedAt, DateTimeOffset.UtcNow)
                .SetProperty(x => x.WelcomeDueAt, (DateTimeOffset?)null), ct);
        return Content("تمت معالجة طلب إلغاء الاشتراك.", "text/plain; charset=utf-8");
    }
}
