using Forasak.Domain.Entities;

namespace Forasak.Application.Catalogue;

public sealed class CatalogueQuery
{
    public ContentType? Type { get; }
    public string? Search { get; }
    public int Page { get; }
    public int PageSize { get; }
    public int Offset => (Page - 1) * PageSize;

    private CatalogueQuery(string? type, string? search, int page, int pageSize)
    {
        Type = Enum.TryParse<ContentType>(type, true, out var parsed) ? parsed : null;
        Search = string.IsNullOrWhiteSpace(search) ? null : search;
        Page = Math.Max(1, page);
        PageSize = Math.Clamp(pageSize, 1, 50);
    }

    public static CatalogueQuery? Create(string? type, string? search, int page, int pageSize) =>
        page > 10000 || search?.Length > 200 ? null : new(type, search, page, pageSize);
}
