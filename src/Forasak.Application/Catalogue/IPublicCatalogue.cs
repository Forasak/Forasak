namespace Forasak.Application.Catalogue;

public interface IPublicCatalogue
{
    public Task<PageResponse<ContentResponse>> SearchAsync(CatalogueQuery request, CancellationToken ct);
    public Task<ContentResponse?> ContentBySlugAsync(string slug, CancellationToken ct);
    public Task<IReadOnlyList<TeamResponse>> TeamAsync(CancellationToken ct);
    public Task<TeamResponse?> TeamBySlugAsync(string slug, CancellationToken ct);
    public Task<IReadOnlyList<NewsResponse>> NewsAsync(CancellationToken ct);
    public Task<NewsResponse?> NewsBySlugAsync(string slug, CancellationToken ct);
    public Task<IReadOnlyList<StoryResponse>> StoriesAsync(CancellationToken ct);
    public Task<StoryResponse?> StoriesBySlugAsync(string slug, CancellationToken ct);
}
