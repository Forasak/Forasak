using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Web.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

namespace Forasak.UnitTests;

public sealed class OpenGraphImageServiceTests
{
    [Fact]
    public async Task PublishedArabicTeamProducesPngCard()
    {
        await using var db = NewDb();
        db.TeamMembers.Add(new TeamMember
        {
            Slug = "sara",
            NameAr = "سارة عبد الله",
            NameEn = "Sara Abdallah",
            RoleAr = "قائدة المجتمع",
            RoleEn = "Community lead",
            Status = PublishStatus.Published,
        });
        await db.SaveChangesAsync();

        var bytes = await new OpenGraphImageService(db, EnvironmentForRepo()).CreateTeamCardAsync("sara", CancellationToken.None);

        Assert.NotNull(bytes);
        Assert.True(bytes!.Length > 10_000);
        Assert.Equal(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }, bytes[..8]);
    }

    [Fact]
    public async Task DraftStoryIsNotExposedAsSocialCard()
    {
        await using var db = NewDb();
        db.StoryItems.Add(new StoryItem { Slug = "draft-story", TitleAr = "قصة", TitleEn = "Story", Status = PublishStatus.Draft });
        await db.SaveChangesAsync();

        var bytes = await new OpenGraphImageService(db, EnvironmentForRepo()).CreateStoryCardAsync("draft-story", CancellationToken.None);

        Assert.Null(bytes);
    }

    private static ForasakDbContext NewDb() => new(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static TestEnvironment EnvironmentForRepo() => new TestEnvironment
    {
        ContentRootPath = Directory.GetCurrentDirectory(),
        WebRootPath = Path.Combine(Directory.GetCurrentDirectory(), "src", "Forasak.Web", "wwwroot"),
        EnvironmentName = "Testing",
        ApplicationName = "Forasak.UnitTests",
        ContentRootFileProvider = new NullFileProvider(),
        WebRootFileProvider = new NullFileProvider(),
    };

    private sealed class TestEnvironment : IWebHostEnvironment
    {
        public string ApplicationName { get; set; } = string.Empty;
        public string EnvironmentName { get; set; } = string.Empty;
        public string ContentRootPath { get; set; } = string.Empty;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
        public string WebRootPath { get; set; } = string.Empty;
        public IFileProvider WebRootFileProvider { get; set; } = new NullFileProvider();
    }
}
