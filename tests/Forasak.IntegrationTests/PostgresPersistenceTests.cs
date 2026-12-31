using Forasak.Application.Catalogue;
using Forasak.Infrastructure.Catalogue;
using Forasak.Infrastructure.Reporting;
using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Forasak.IntegrationTests;

public sealed class PostgresPersistenceTests
{
    [Fact]
    public async Task ConfiguredPostgresPersistsAndFiltersAnIsolatedPublishedRecord()
    {
        var connectionString = Environment.GetEnvironmentVariable("FORASAK_TEST_POSTGRES_CONNECTION")
            ?? throw new InvalidOperationException("FORASAK_TEST_POSTGRES_CONNECTION is required for the PostgreSQL integration test.");

        await using var db = new ForasakDbContext(new DbContextOptionsBuilder<ForasakDbContext>().UseNpgsql(connectionString).Options);
        Assert.True(await db.Database.CanConnectAsync());

        var slug = $"codex-postgres-{Guid.NewGuid():N}";
        var published = new ContentItem
        {
            Slug = slug,
            Type = ContentType.Sessions,
            TitleAr = "اختبار PostgreSQL",
            TitleEn = "PostgreSQL verification",
            SummaryAr = "اختبار عزل النشر",
            SummaryEn = "Publication isolation verification",
            BodyAr = "محتوى الاختبار",
            BodyEn = "Test body",
            Status = PublishStatus.Published,
        };
        var draft = new ContentItem
        {
            Slug = $"{slug}-draft",
            Type = ContentType.Sessions,
            TitleAr = "مسودة",
            TitleEn = "Draft",
            SummaryAr = "مسودة",
            SummaryEn = "Draft",
            BodyAr = "مسودة",
            BodyEn = "Draft",
            Status = PublishStatus.Draft,
        };

        try
        {
            published.DraftJson = """{"titleEn":"Private draft"}""";
            published.SummaryAr = slug;
            draft.SummaryAr = slug;
            db.ContentItems.AddRange(published, draft);
            await db.SaveChangesAsync();

            var visible = await db.ContentItems.AsNoTracking()
                .Where(x => x.Status == PublishStatus.Published && (x.Slug == slug || x.Slug == draft.Slug))
                .Select(x => x.Slug)
                .ToListAsync();

            Assert.Equal([slug], visible);
            var catalogue = new PublicCatalogue(db);
            var query = Assert.IsType<CatalogueQuery>(CatalogueQuery.Create("sessions", slug, 1, 50));
            var page = await catalogue.SearchAsync(query, CancellationToken.None);
            Assert.Equal(1, page.Total);
            var item = Assert.Single(page.Items);
            Assert.Equal(published.TitleEn, item.Title.En);
            Assert.Equal(item.Id, (await catalogue.ContentBySlugAsync(slug, CancellationToken.None))?.Id);
            Assert.Null(await catalogue.ContentBySlugAsync(draft.Slug, CancellationToken.None));

            var reports = new AdminReports(db);
            var report = await reports.DashboardAsync(CancellationToken.None);
            Assert.Equal(await reports.SummaryAsync(CancellationToken.None), report.Summary);
            Assert.Equal(report.Summary.Content, report.ByType.Sum(group => group.Count));
            Assert.Equal(await db.ContentItems.CountAsync(x => x.Status == PublishStatus.Published), report.Published);
            Assert.Equal(await db.Inquiries.CountAsync(x => x.Status != SubmissionStatus.Resolved), report.OpenInquiries);
        }
        finally
        {
            db.ContentItems.RemoveRange(db.ContentItems.Where(x => x.Slug == slug || x.Slug == draft.Slug));
            await db.SaveChangesAsync();
        }
    }
}
