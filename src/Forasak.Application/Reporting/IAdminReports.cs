namespace Forasak.Application.Reporting;

public sealed record AdminSummary(int Content, int Team, int News, int Stories, int Subscribers, int Feedback, int Inquiries);
public sealed record ContentCount(string Type, int Count);
public sealed record RecentContent(Guid Id, string Slug, string TitleAr, string TitleEn, string Type,
    string Status, bool HasDraft, string? Image, DateTimeOffset UpdatedAt);
public sealed record ActivityEntry(Guid Id, string Actor, string Action, string ResourceType, Guid? ResourceId, DateTimeOffset CreatedAt);
public sealed record DashboardData(AdminSummary Summary, IReadOnlyList<RecentContent> Content, IReadOnlyList<ContentCount> ByType,
    int Published, int Archived, IReadOnlyList<ActivityEntry> Activity, int OpenInquiries, int PendingWelcome);

public interface IAdminReports
{
    public Task<AdminSummary> SummaryAsync(CancellationToken ct);
    public Task<DashboardData> DashboardAsync(CancellationToken ct);
    public Task<IReadOnlyList<ActivityEntry>> ActivityAsync(int take, CancellationToken ct);
}
