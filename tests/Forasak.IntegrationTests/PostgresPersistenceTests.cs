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
            db.ContentItems.AddRange(published, draft);
            await db.SaveChangesAsync();

            var visible = await db.ContentItems.AsNoTracking()
                .Where(x => x.Status == PublishStatus.Published && (x.Slug == slug || x.Slug == draft.Slug))
                .Select(x => x.Slug)
                .ToListAsync();

            Assert.Equal([slug], visible);
        }
        finally
        {
            db.ContentItems.RemoveRange(db.ContentItems.Where(x => x.Slug == slug || x.Slug == draft.Slug));
            await db.SaveChangesAsync();
        }
    }
}
