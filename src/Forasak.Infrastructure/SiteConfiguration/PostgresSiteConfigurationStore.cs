using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Forasak.Application.SiteConfiguration;
using Forasak.Infrastructure.Persistence;
using Forasak.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Infrastructure.SiteConfiguration;

public sealed class PostgresSiteConfigurationStore(ForasakDbContext db) : ISiteConfigurationStore
{
    public async Task<JsonObject> GetPublishedAsync(CancellationToken cancellationToken = default)
        => await ReadLatestAsync("published", cancellationToken) ?? Defaults();

    public async Task<JsonObject> GetDraftAsync(CancellationToken cancellationToken = default)
        => await ReadLatestAsync("draft", cancellationToken) ?? await GetPublishedAsync(cancellationToken);

    public async Task<IReadOnlyList<JsonObject>> GetHistoryAsync(CancellationToken cancellationToken = default)
        => await db.SiteConfigurationVersions.AsNoTracking().Where(x => x.State == "published")
            .OrderByDescending(x => x.Revision).Select(x => x.PayloadJson).ToListAsync(cancellationToken)
            .ContinueWith(t => (IReadOnlyList<JsonObject>)t.Result.Select(Parse).ToArray(), cancellationToken);

    public async Task DeleteHistoryAsync(int revision, CancellationToken cancellationToken = default)
    {
        var current = await db.SiteConfigurationVersions.AsNoTracking()
            .Where(x => x.State == "published")
            .OrderByDescending(x => x.Revision)
            .FirstOrDefaultAsync(cancellationToken);
        if (current is null || current.Revision == revision)
        {
            throw new InvalidOperationException("The current published configuration cannot be deleted.");
        }

        var version = await db.SiteConfigurationVersions
            .SingleOrDefaultAsync(x => x.State == "published" && x.Revision == revision, cancellationToken);
        if (version is null)
        {
            throw new InvalidOperationException($"Configuration revision {revision} was not found.");
        }

        db.SiteConfigurationVersions.Remove(version);
        await db.SaveChangesAsync(cancellationToken);
    }

    public async Task<JsonObject> SaveDraftAsync(JsonObject configuration, int expectedRevision, string actor, CancellationToken cancellationToken = default)
    {
        await EnsureSeedAsync(cancellationToken);
        var current = await CurrentRevisionAsync(cancellationToken);
        if (current != expectedRevision)
        {
            var publishedRevision = await db.SiteConfigurationVersions.AsNoTracking().Where(x => x.State == "published").Select(x => (int?)x.Revision).MaxAsync(cancellationToken) ?? 1;
            if (expectedRevision != publishedRevision || current != publishedRevision + 1)
            {
                throw new ConfigurationConflictException(current);
            }
        }
        Validate(configuration);
        var next = configuration.DeepClone()!.AsObject();
        next["revision"] = current + 1;
        next["state"] = "draft";
        next["updatedBy"] = actor;
        next["updatedAt"] = DateTimeOffset.UtcNow;
        db.SiteConfigurationVersions.Add(CreateVersion(next, "draft", actor));
        await db.SaveChangesAsync(cancellationToken);
        return next;
    }

    public async Task<JsonObject> PublishAsync(int expectedRevision, string actor, CancellationToken cancellationToken = default)
    {
        await EnsureSeedAsync(cancellationToken);
        var current = await CurrentRevisionAsync(cancellationToken);
        EnsureRevision(current, expectedRevision);
        var draft = await GetDraftAsync(cancellationToken);
        Validate(draft);
        var next = draft.DeepClone()!.AsObject();
        next["revision"] = current + 1;
        next["state"] = "published";
        next["publishedBy"] = actor;
        next["publishedAt"] = DateTimeOffset.UtcNow;
        db.SiteConfigurationVersions.Add(CreateVersion(next, "published", actor));
        await db.SaveChangesAsync(cancellationToken);
        return next;
    }

    public async Task<JsonObject> RollbackAsync(int revision, int expectedRevision, string actor, CancellationToken cancellationToken = default)
    {
        await EnsureSeedAsync(cancellationToken);
        var current = await CurrentRevisionAsync(cancellationToken);
        EnsureRevision(current, expectedRevision);
        var snapshotJson = await db.SiteConfigurationVersions.AsNoTracking()
            .Where(x => x.State == "published" && x.Revision == revision).Select(x => x.PayloadJson).SingleOrDefaultAsync(cancellationToken)
            ?? throw new InvalidOperationException($"Configuration revision {revision} was not found.");
        var next = Parse(snapshotJson);
        next["revision"] = current + 1;
        next["state"] = "published";
        next["publishedBy"] = actor;
        next["publishedAt"] = DateTimeOffset.UtcNow;
        db.SiteConfigurationVersions.Add(CreateVersion(next, "published", actor));
        db.SiteConfigurationVersions.Add(CreateVersion(next, "draft", actor));
        await db.SaveChangesAsync(cancellationToken);
        return next;
    }

    private async Task<JsonObject?> ReadLatestAsync(string state, CancellationToken cancellationToken)
    {
        var payload = await db.SiteConfigurationVersions.AsNoTracking().Where(x => x.State == state)
            .OrderByDescending(x => x.Revision).Select(x => x.PayloadJson).FirstOrDefaultAsync(cancellationToken);
        return payload is null ? null : Parse(payload);
    }

    private async Task<int> CurrentRevisionAsync(CancellationToken cancellationToken)
        => await db.SiteConfigurationVersions.AsNoTracking().Select(x => (int?)x.Revision).MaxAsync(cancellationToken) ?? 1;

    private async Task EnsureSeedAsync(CancellationToken cancellationToken)
    {
        if (await db.SiteConfigurationVersions.AnyAsync(cancellationToken))
        {
            return;
        }
        var defaults = Defaults();
        db.SiteConfigurationVersions.Add(CreateVersion(defaults, "published", "system"));
        db.SiteConfigurationVersions.Add(CreateVersion(defaults, "draft", "system"));
        await db.SaveChangesAsync(cancellationToken);
    }

    private static SiteConfigurationVersion CreateVersion(JsonObject payload, string state, string actor) => new()
    {
        Revision = payload["revision"]?.GetValue<int>() ?? 1, State = state, Actor = actor, PayloadJson = payload.ToJsonString()
    };

    private static JsonObject Parse(string value) => JsonNode.Parse(value)?.AsObject() ?? throw new InvalidOperationException("Invalid stored configuration.");
    private static void EnsureRevision(int current, int expected)
    {
        if (current != expected)
        {
            throw new ConfigurationConflictException(current);
        }
    }

    private static void Validate(JsonObject configuration)
    {
        if (configuration["schemaVersion"]?.GetValue<int>() != 1)
        {
            throw new InvalidOperationException("Unsupported configuration schema version.");
        }
        var theme = configuration["theme"]?.AsObject() ?? throw new InvalidOperationException("Theme is required.");
        foreach (var property in new[] { "primary", "deep", "navy", "accent", "coral", "page", "surface", "muted", "border" })
        {
            var value = theme[property]?.GetValue<string>() ?? string.Empty;
            if (!Regex.IsMatch(value, "^#[0-9a-fA-F]{6}$"))
            {
                throw new InvalidOperationException($"theme.{property} must be a six-digit hex color.");
            }
        }
        var json = configuration.ToJsonString();
        if (Regex.IsMatch(json, @"(?:javascript|vbscript|data):", RegexOptions.IgnoreCase))
        {
            throw new InvalidOperationException("Unsafe configuration value.");
        }
    }

    private static JsonObject Defaults() => JsonNode.Parse("""
    {"schemaVersion":1,"revision":1,"state":"published","branding":{"websiteName":{"ar":"فُرصك","en":"Forasak"},"logoUrl":"/media/logo.webp","faviconUrl":"/favicon.ico"},"theme":{"primary":"#32CBB8","deep":"#006B5F","navy":"#1B263B","accent":"#F4AF42","coral":"#DD6367","page":"#F8FCFB","surface":"#F0FBF8","muted":"#627080","border":"#DBE8E5"},"typography":{"arabic":"Cairo","arabicDisplay":"Almarai","english":"Manrope","mono":"IBM Plex Mono"},"layout":{"maxWidth":"1240px","radiusCard":"24px","radiusControl":"16px"},"navigation":{"items":[],"community":{"enabled":true,"label":{"ar":"انضم للمجتمع","en":"Join community"},"href":"/contact","target":"_self"}},"communication":{"widgetEnabled":true,"widgetLabel":{"ar":"تواصل مع فرصك","en":"Connect with Forasak"},"channels":[]},"support":{"bankDetails":{"ar":"","en":""},"walletDetails":{"ar":"","en":""}},"motion":{"enabled":true,"preset":"balanced","scrollReveal":true,"parallax":true,"pageTransitions":true,"microInteractions":true,"decorativeMotion":true,"revealDurationMs":560,"staggerMs":70},"features":{"content":true,"team":true,"support":true,"announcements":true},"seo":{"title":{"ar":"فُرصك — جسور إلى الفرص","en":"Forasak — Bridges to opportunity"},"description":{"ar":"مجتمع فرصك التعليمي والمهني.","en":"Forasak is an educational and professional opportunity community."}}
    }
    """)!.AsObject();
}
