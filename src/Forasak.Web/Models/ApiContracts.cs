using System.ComponentModel.DataAnnotations;
using Forasak.Domain.Entities;

namespace Forasak.Web.Models;

public sealed record LocalizedText(string Ar, string En);
public sealed record ContentResponse(Guid Id, string Slug, string Type, LocalizedText Title, LocalizedText Summary, LocalizedText Body, IReadOnlyList<string> Outcomes, string? Image, string? ResourceUrl, DateTimeOffset? Date, int? DurationMinutes);
public sealed record TeamResponse(Guid Id, string Slug, LocalizedText Name, LocalizedText Role, LocalizedText Summary, LocalizedText Body, string? Image, string? Quote);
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

public sealed class FeedbackRequest
{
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
    [Required, StringLength(160)] public string Slug { get; set; } = string.Empty;
    [Required] public ContentType Type { get; set; }
    [Required, StringLength(240)] public string TitleAr { get; set; } = string.Empty;
    [Required, StringLength(240)] public string TitleEn { get; set; } = string.Empty;
    [Required, StringLength(500)] public string SummaryAr { get; set; } = string.Empty;
    [Required, StringLength(500)] public string SummaryEn { get; set; } = string.Empty;
    [Required, StringLength(20000)] public string BodyAr { get; set; } = string.Empty;
    [Required, StringLength(20000)] public string BodyEn { get; set; } = string.Empty;
    public string[] Outcomes { get; set; } = [];
    [Url, StringLength(1000)] public string? Image { get; set; }
    [Url, StringLength(1000)] public string? ResourceUrl { get; set; }
    public DateTimeOffset? Date { get; set; }
    [Range(1, 1440)] public int? DurationMinutes { get; set; }
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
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
