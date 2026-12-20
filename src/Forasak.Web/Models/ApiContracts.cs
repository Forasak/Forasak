using System.ComponentModel.DataAnnotations;
using Forasak.Domain.Entities;

namespace Forasak.Web.Models;

public sealed record LocalizedText(string Ar, string En);
public sealed record ContentResponse(Guid Id, string Slug, string Type, LocalizedText Title, LocalizedText Summary, LocalizedText Body, IReadOnlyList<string> Outcomes, string? Image, string? ResourceUrl, DateTimeOffset? Date, int? DurationMinutes, string? Instructor = null, string? CourseKey = null);
public sealed record TeamResponse(Guid Id, string Slug, LocalizedText Name, LocalizedText Role, LocalizedText Summary, LocalizedText Body, string? Image, LocalizedText? Quote, IReadOnlyList<string> ProfessionalLinks);
public sealed record NewsResponse(Guid Id, string Slug, LocalizedText Title, LocalizedText Summary, LocalizedText Body, string Type, string? Image, string? ExternalUrl, DateTimeOffset? Date);
public sealed record StoryResponse(Guid Id, string Slug, LocalizedText Title, LocalizedText Summary, LocalizedText Body, string? Image, string? ExternalUrl);
public sealed record PageResponse<T>(IReadOnlyList<T> Items, int Page, int PageSize, int Total);

public sealed class InquiryRequest
{
    [Required, StringLength(120)] public string Name { get; set; } = string.Empty;
    [Required, EmailAddress, StringLength(320)] public string Email { get; set; } = string.Empty;
    [StringLength(180)] public string? Subject { get; set; }
    [Required, StringLength(5000, MinimumLength = 10)] public string Message { get; set; } = string.Empty;
    public InquiryKind Kind { get; set; } = InquiryKind.Contact;
}

public sealed class SubscriptionRequest
{
    [Required, EmailAddress, StringLength(320)] public string Email { get; set; } = string.Empty;
    public bool Consent { get; set; }
    [StringLength(40)] public string? AgeRange { get; set; }
    [StringLength(80)] public string? StudyStatus { get; set; }
    [StringLength(120)] public string? DiscoverySource { get; set; }
}

public sealed class UnsubscribeRequest
{
    [Required, EmailAddress, StringLength(320)] public string Email { get; set; } = string.Empty;
}

public sealed class BroadcastEmailRequest
{
    [Required, StringLength(180)] public string Subject { get; set; } = string.Empty;
    [Required, StringLength(20000, MinimumLength = 1)] public string Body { get; set; } = string.Empty;
}

public sealed class FeedbackRequest
{
    [StringLength(100)] public string? Name { get; set; }
    [Range(1, 5)] public int Rating { get; set; }
    [StringLength(2000)] public string? Comment { get; set; }
}

public sealed class LoginRequest
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}

public sealed class ContentRequest
{
    [StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Required] public ContentType Type { get; set; }
    [Required, StringLength(240)] public string TitleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleEn { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    public string[] Outcomes { get; set; } = [];
    public Guid? CategoryId { get; set; }
    [StringLength(1000)] public string? Image { get; set; }
    [StringLength(1000)] public string? ResourceUrl { get; set; }
    public DateTimeOffset? Date { get; set; }
    [Range(1, 1440)] public int? DurationMinutes { get; set; }
    [StringLength(120)] public string? Instructor { get; set; }
    [StringLength(120)] public string? CourseKey { get; set; }
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
}

public sealed class TeamRequest
{
    [StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Range(0, 100000)] public int DisplayOrder { get; set; }
    [Required, StringLength(240)] public string NameAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string NameEn { get; set; } = string.Empty;
    [Required, StringLength(240)] public string RoleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string RoleEn { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    [StringLength(2000)] public string? QuoteAr { get; set; }
    [StringLength(2000)] public string? QuoteEn { get; set; }
    [StringLength(1000)] public string? Image { get; set; }
    public string[] ProfessionalLinks { get; set; } = [];
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
}

public sealed class NewsRequest
{
    [StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleEn { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    [Required, StringLength(80)] public string Type { get; set; } = "announcement";
    [StringLength(1000)] public string? Image { get; set; }
    [StringLength(1000)] public string? ExternalUrl { get; set; }
    public DateTimeOffset? Date { get; set; }
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
}

public sealed class StoryRequest
{
    [StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleEn { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    [StringLength(1000)] public string? Image { get; set; }
    [StringLength(1000)] public string? ExternalUrl { get; set; }
    [StringLength(500)] public string? ConsentReference { get; set; }
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
}

public sealed class CategoryRequest
{
    [Required, StringLength(80)] public string Key { get; set; } = string.Empty;
    [Required, StringLength(160)] public string NameAr { get; set; } = string.Empty;
    [Required, StringLength(160)] public string NameEn { get; set; } = string.Empty;
    [Required, StringLength(40)] public string Color { get; set; } = "teal";
}

public sealed class SimplePublishRequest
{
    [Required, StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleEn { get; set; } = string.Empty;
    [Required, StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [Required, StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [Required, StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [Required, StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    [Url, StringLength(1000)] public string? Image { get; set; }
    [Url, StringLength(1000)] public string? ExternalUrl { get; set; }
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
}
