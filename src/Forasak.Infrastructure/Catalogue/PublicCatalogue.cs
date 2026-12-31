using System.Linq.Expressions;
using System.Text.Json;
using Forasak.Application.Catalogue;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Infrastructure.Catalogue;

public sealed class PublicCatalogue(ForasakDbContext db) : IPublicCatalogue
{
    private IQueryable<T> Published<T>() where T : PublishableEntity =>
        db.Set<T>().AsNoTracking().Where(x => x.Status == PublishStatus.Published);

    public async Task<PageResponse<ContentResponse>> SearchAsync(CatalogueQuery request, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(request);
        var query = Published<ContentItem>();
        if (request.Type is { } type)
        {
            query = query.Where(x => x.Type == type);
        }
        if (request.Search is { } q)
        {
            query = query.Where(x => x.TitleAr.Contains(q) || x.TitleEn.Contains(q)
                || x.SummaryAr.Contains(q) || x.SummaryEn.Contains(q));
        }

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(x => x.PublishedAt)
            .ThenBy(x => x.TitleEn).ThenBy(x => x.Id)
            .Skip(request.Offset).Take(request.PageSize)
            .Select(ToContent).ToArrayAsync(ct);
        return new(items, request.Page, request.PageSize, total);
    }

    public Task<ContentResponse?> ContentBySlugAsync(string slug, CancellationToken ct)
        => Published<ContentItem>().Where(x => x.Slug == slug)
            .Select(ToContent).SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<TeamResponse>> TeamAsync(CancellationToken ct)
        => await Published<TeamMember>().OrderBy(x => x.DisplayOrder).ThenBy(x => x.NameEn)
            .Select(ToTeam).ToListAsync(ct);

    public Task<TeamResponse?> TeamBySlugAsync(string slug, CancellationToken ct)
        => Published<TeamMember>().Where(x => x.Slug == slug)
            .Select(ToTeam).SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<NewsResponse>> NewsAsync(CancellationToken ct)
        => await Published<NewsItem>().OrderByDescending(x => x.EventDate ?? x.PublishedAt)
            .Select(ToNews).ToListAsync(ct);

    public Task<NewsResponse?> NewsBySlugAsync(string slug, CancellationToken ct)
        => Published<NewsItem>().Where(x => x.Slug == slug)
            .Select(ToNews).SingleOrDefaultAsync(ct);

    public async Task<IReadOnlyList<StoryResponse>> StoriesAsync(CancellationToken ct)
        => await Published<StoryItem>().OrderByDescending(x => x.PublishedAt)
            .Select(ToStory).ToListAsync(ct);

    public Task<StoryResponse?> StoriesBySlugAsync(string slug, CancellationToken ct)
        => Published<StoryItem>().Where(x => x.Slug == slug)
            .Select(ToStory).SingleOrDefaultAsync(ct);

    // Pass only the JSON column to the client-side converter. EF must never fetch DraftJson.
    private static string[] Strings(string json) => JsonSerializer.Deserialize<string[]>(json) ?? [];

    private static readonly Expression<Func<ContentItem, ContentResponse>> ToContent = x => new(
        x.Id, x.Slug, x.Type.ToString().ToLowerInvariant(), new(x.TitleAr, x.TitleEn),
        new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), Strings(x.OutcomesJson),
        x.CoverMediaUrl, x.ResourceUrl, x.EventDate, x.DurationMinutes, x.Instructor, x.CourseKey);

    private static readonly Expression<Func<TeamMember, TeamResponse>> ToTeam = x => new(
        x.Id, x.Slug, new(x.NameAr, x.NameEn), new(x.RoleAr, x.RoleEn),
        new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.ImageUrl,
        Quote(x.QuoteAr, x.QuoteEn), Strings(x.ProfessionalLinksJson ?? "[]"));

    private static LocalizedText? Quote(string? ar, string? en) =>
        string.IsNullOrWhiteSpace(ar) && string.IsNullOrWhiteSpace(en)
            ? null : new(ar ?? string.Empty, en ?? string.Empty);

    private static readonly Expression<Func<NewsItem, NewsResponse>> ToNews = x => new(x.Id, x.Slug, new(x.TitleAr, x.TitleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.Type, x.ImageUrl, x.ExternalUrl, x.EventDate);
    private static readonly Expression<Func<StoryItem, StoryResponse>> ToStory = x => new(x.Id, x.Slug, new(x.TitleAr, x.TitleEn), new(x.SummaryAr, x.SummaryEn), new(x.BodyAr, x.BodyEn), x.ImageUrl, x.ExternalUrl);
}
