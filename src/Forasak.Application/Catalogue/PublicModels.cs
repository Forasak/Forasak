namespace Forasak.Application.Catalogue;

public sealed record LocalizedText(string Ar, string En);
public sealed record ContentResponse(Guid Id, string Slug, string Type, LocalizedText Title, LocalizedText Summary, LocalizedText Body, IReadOnlyList<string> Outcomes, string? Image, string? ResourceUrl, DateTimeOffset? Date, int? DurationMinutes, string? Instructor = null, string? CourseKey = null);
public sealed record TeamResponse(Guid Id, string Slug, LocalizedText Name, LocalizedText Role, LocalizedText Summary, LocalizedText Body, string? Image, LocalizedText? Quote, IReadOnlyList<string> ProfessionalLinks);
public sealed record NewsResponse(Guid Id, string Slug, LocalizedText Title, LocalizedText Summary, LocalizedText Body, string Type, string? Image, string? ExternalUrl, DateTimeOffset? Date);
public sealed record StoryResponse(Guid Id, string Slug, LocalizedText Title, LocalizedText Summary, LocalizedText Body, string? Image, string? ExternalUrl);
public sealed record PageResponse<T>(IReadOnlyList<T> Items, int Page, int PageSize, int Total);
