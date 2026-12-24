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
    {
        var draft = await ReadLatestAsync("draft", cancellationToken);
        var published = await GetPublishedAsync(cancellationToken);
        return draft is not null && draft["revision"]!.GetValue<int>() > published["revision"]!.GetValue<int>()
            ? draft : published;
    }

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

    private static void ValidateText(JsonNode? pair, int limit, bool required = false)
    {
        foreach (var language in new[] { "ar", "en" })
        {
            if (pair?[language]?.GetValue<string>() is not string text || text.Length > limit ||
                (required && string.IsNullOrWhiteSpace(text)))
                { throw new InvalidOperationException("Invalid localized page text."); }
        }
    }

    private static void ValidateImage(JsonNode? node)
    {
        var url = node?.GetValue<string>() ?? throw new InvalidOperationException("Image field missing.");
        if (url.Length == 0) { return; }
        if (url.Length <= 2048 && !url.Any(char.IsControl) && !url.Contains('\\') &&
            (Regex.IsMatch(url, @"^/(media|uploads)/[a-zA-Z0-9_./%-]+$") && !url.Contains("..") ||
             Uri.TryCreate(url, UriKind.Absolute, out var image) && image.Scheme == Uri.UriSchemeHttps &&
             image.Host.Length > 0 && image.UserInfo.Length == 0)) { return; }
        throw new InvalidOperationException("Use HTTPS or a local media path.");
    }

    private static void Validate(JsonObject configuration)
    {
        if (configuration["schemaVersion"]?.GetValue<int>() != 1)
        {
            throw new InvalidOperationException("Unsupported configuration schema version.");
        }
        if (configuration["home"] is JsonObject home)
        {
            var native = new HashSet<string>(StringComparer.Ordinal)
                { "hero", "problem", "bridge", "paths", "how", "choices", "questions", "newsletter" };
            var ids = new HashSet<string>(StringComparer.Ordinal);
            if (home["sections"] is not JsonArray sections || sections.Count > 64)
                { throw new InvalidOperationException("Invalid home section list."); }
            foreach (var section in sections)
            {
                if (section is not JsonObject item || item["id"]?.GetValue<string>() is not string id ||
                    !ids.Add(id) || item["visible"]?.GetValue<bool>() is null)
                    { throw new InvalidOperationException("Invalid or duplicate section."); }
                if (native.Contains(id) && item["custom"] is null) { continue; }
                if (!id.StartsWith("custom-", StringComparison.Ordinal) || !Guid.TryParseExact(id[7..], "D", out _) ||
                    item["custom"] is not JsonObject block)
                    { throw new InvalidOperationException("Unknown section type."); }
                if (block["page"]?.GetValue<string>() is string page &&
                    page is not ("" or "/about" or "/team" or "/content" or "/experience" or "/guide" or "/stories" or "/news" or "/support" or "/contact" or "/privacy" or "/copyright"))
                {
                    throw new InvalidOperationException("Unknown page.");
                }
                ValidateText(block["title"], 120, true);
                ValidateText(block["body"], 5000);
                ValidateText(block["alt"], 250);
                ValidateImage(block["image"]);
            }
            if (home["copy"] is JsonObject copy)
                { foreach (var pair in copy) { ValidateText(pair.Value, 2000); } }
            if (home["images"] is JsonObject images)
                { foreach (var asset in images) { ValidateImage(asset.Value); } }
            ValidateText(home["title"], 45);
            ValidateText(home["accent"], 45);
            ValidateText(home["intro"], 300);
            ValidateImage(home["image"]);
        }
        ValidateImage(configuration["branding"]?["logoUrl"]);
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
