using Forasak.Application.Reporting;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Infrastructure.Reporting;

public sealed class AdminReports(ForasakDbContext db) : IAdminReports
{
    private enum Metric { Content, Team, News, Stories, Subscribers, Feedback, Inquiries }

    // Aggregate each table before UNION ALL. Empty groups are absent and count as zero.
    private async Task<(AdminSummary Summary, int Pending, int Open)> TotalsAsync(CancellationToken ct)
    {
        var counts = await db.ContentItems.GroupBy(_ => 1)
            .Select(g => new { Key = Metric.Content, Total = g.Count(), Extra = 0 })
            .Concat(db.TeamMembers.GroupBy(_ => 1).Select(g => new { Key = Metric.Team, Total = g.Count(), Extra = 0 }))
            .Concat(db.NewsItems.GroupBy(_ => 1).Select(g => new { Key = Metric.News, Total = g.Count(), Extra = 0 }))
            .Concat(db.StoryItems.GroupBy(_ => 1).Select(g => new { Key = Metric.Stories, Total = g.Count(), Extra = 0 }))
            .Concat(db.FeedbackResponses.GroupBy(_ => 1).Select(g => new { Key = Metric.Feedback, Total = g.Count(), Extra = 0 }))
            .Concat(db.Subscribers.Where(x => x.UnsubscribedAt == null).GroupBy(_ => 1)
                .Select(g => new { Key = Metric.Subscribers, Total = g.Count(), Extra = g.Count(x => x.WelcomeDueAt != null) }))
            .Concat(db.Inquiries.GroupBy(_ => 1)
                .Select(g => new { Key = Metric.Inquiries, Total = g.Count(), Extra = g.Count(x => x.Status != SubmissionStatus.Resolved) }))
            .ToDictionaryAsync(x => x.Key, ct);

        int Total(Metric key) => counts.GetValueOrDefault(key)?.Total ?? 0;
        var summary = new AdminSummary(Total(Metric.Content), Total(Metric.Team), Total(Metric.News),
            Total(Metric.Stories), Total(Metric.Subscribers), Total(Metric.Feedback), Total(Metric.Inquiries));
        return (summary, counts.GetValueOrDefault(Metric.Subscribers)?.Extra ?? 0, counts.GetValueOrDefault(Metric.Inquiries)?.Extra ?? 0);
    }

    public async Task<AdminSummary> SummaryAsync(CancellationToken ct) => (await TotalsAsync(ct)).Summary;

    public async Task<DashboardData> DashboardAsync(CancellationToken ct)
    {
        var totals = await TotalsAsync(ct);
        var content = await db.ContentItems.AsNoTracking().OrderByDescending(x => x.UpdatedAt).Take(12)
            .Select(x => new RecentContent(x.Id, x.Slug, x.TitleAr, x.TitleEn, x.Type.ToString(),
                x.DraftJson != null ? "Draft" : x.Status.ToString(), x.DraftJson != null, x.CoverMediaUrl, x.UpdatedAt))
            .ToListAsync(ct);
        var counts = await db.ContentItems.GroupBy(x => x.Type)
            .Select(g => new { Type = g.Key, Total = g.Count(), Published = g.Count(x => x.Status == PublishStatus.Published),
                Archived = g.Count(x => x.Status == PublishStatus.Archived) }).ToListAsync(ct);
        return new(totals.Summary, content, counts.Select(g => new ContentCount(g.Type.ToString(), g.Total)).ToArray(),
            counts.Sum(g => g.Published), counts.Sum(g => g.Archived), await ActivityAsync(8, ct), totals.Open, totals.Pending);
    }

    public async Task<IReadOnlyList<ActivityEntry>> ActivityAsync(int take, CancellationToken ct) =>
        await db.AdminAuditEvents.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(Math.Clamp(take, 1, 50))
            .Select(x => new ActivityEntry(x.Id, x.Actor, x.Action, x.ResourceType, x.ResourceId, x.CreatedAt)).ToListAsync(ct);
}
