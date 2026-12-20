namespace Forasak.Domain.Entities;

public enum PublishStatus { Draft, Published, Archived }
public enum ContentType { Sessions, Workshops, Courses, Articles, Guides }

public abstract class PublishableEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Slug { get; set; } = string.Empty;
    public PublishStatus Status { get; set; } = PublishStatus.Draft;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? PublishedAt { get; set; }
    // A serialized draft is retained separately while the published entity fields remain live.
    // This keeps the current schema compatible while enforcing draft/publication isolation.
    public string? DraftJson { get; set; }
    public DateTimeOffset? DraftUpdatedAt { get; set; }
}

public sealed class Category
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Key { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string Color { get; set; } = "teal";
    public ICollection<ContentItem> ContentItems { get; set; } = [];
}

public sealed class ContentItem : PublishableEntity
{
    public ContentType Type { get; set; }
    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }
    public string TitleAr { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string SummaryAr { get; set; } = string.Empty;
    public string SummaryEn { get; set; } = string.Empty;
    public string BodyAr { get; set; } = string.Empty;
    public string BodyEn { get; set; } = string.Empty;
    public string OutcomesJson { get; set; } = "[]";
    public string? CoverMediaUrl { get; set; }
    public string? ResourceUrl { get; set; }
    public DateTimeOffset? EventDate { get; set; }
    public int? DurationMinutes { get; set; }
    [System.ComponentModel.DataAnnotations.MaxLength(120)] public string? Instructor { get; set; }
    [System.ComponentModel.DataAnnotations.MaxLength(120)] public string? CourseKey { get; set; }
}

public sealed class TeamMember : PublishableEntity
{
    public int DisplayOrder { get; set; }
    public string NameAr { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string RoleAr { get; set; } = string.Empty;
    public string RoleEn { get; set; } = string.Empty;
    public string SummaryAr { get; set; } = string.Empty;
    public string SummaryEn { get; set; } = string.Empty;
    public string BodyAr { get; set; } = string.Empty;
    public string BodyEn { get; set; } = string.Empty;
    public string? QuoteAr { get; set; }
    public string? QuoteEn { get; set; }
    public string? ImageUrl { get; set; }
    public string? ProfessionalLinksJson { get; set; }
}

public sealed class NewsItem : PublishableEntity
{
    public string TitleAr { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string SummaryAr { get; set; } = string.Empty;
    public string SummaryEn { get; set; } = string.Empty;
    public string BodyAr { get; set; } = string.Empty;
    public string BodyEn { get; set; } = string.Empty;
    public string Type { get; set; } = "announcement";
    public string? ImageUrl { get; set; }
    public string? ExternalUrl { get; set; }
    public DateTimeOffset? EventDate { get; set; }
}

public sealed class StoryItem : PublishableEntity
{
    public string TitleAr { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string SummaryAr { get; set; } = string.Empty;
    public string SummaryEn { get; set; } = string.Empty;
    public string BodyAr { get; set; } = string.Empty;
    public string BodyEn { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string? ExternalUrl { get; set; }
    public string? ConsentReference { get; set; }
}

public sealed class MediaAsset
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string FileName { get; set; } = string.Empty;
    public string StoragePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string AltAr { get; set; } = string.Empty;
    public string AltEn { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public enum InquiryKind { Contact, Support }
public enum SubmissionStatus { New, InProgress, Resolved }

public sealed class Subscriber
{
    public DateTimeOffset? WelcomeDueAt { get; set; }
    public int WelcomeAttempts { get; set; }
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Email { get; set; } = string.Empty;
    public DateTimeOffset ConsentedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UnsubscribedAt { get; set; }
    public string? AgeRange { get; set; }
    public string? StudyStatus { get; set; }
    public string? DiscoverySource { get; set; }
}

public sealed class FeedbackResponse
{
    [System.ComponentModel.DataAnnotations.MaxLength(100)] public string? Name { get; set; }
    public Guid Id { get; set; } = Guid.NewGuid();
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class Inquiry
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public InquiryKind Kind { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Subject { get; set; }
    public string Message { get; set; } = string.Empty;
    public SubmissionStatus Status { get; set; } = SubmissionStatus.New;
    public string EmailDeliveryStatus { get; set; } = "Pending";
    public int EmailDeliveryAttempts { get; set; }
    public DateTimeOffset? EmailLastAttemptAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class SiteConfigurationVersion
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public int Revision { get; set; }
    public string State { get; set; } = "draft";
    public string PayloadJson { get; set; } = "{}";
    public string Actor { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AdminAuditEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Actor { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string ResourceType { get; set; } = string.Empty;
    public Guid? ResourceId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
