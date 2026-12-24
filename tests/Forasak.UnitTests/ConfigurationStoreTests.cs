using System.Text.Json.Nodes;
using Forasak.Infrastructure.Persistence;
using Forasak.Infrastructure.SiteConfiguration;
using Microsoft.EntityFrameworkCore;

namespace Forasak.UnitTests;

public sealed class ConfigurationStoreTests
{
    [Fact]
    public async Task DraftPublishAndRollbackPreserveRevisionHistory()
    {
        await using var db = new ForasakDbContext(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var store = new PostgresSiteConfigurationStore(db);
        var draft = await store.GetDraftAsync();
        draft["theme"]!.AsObject()["primary"] = "#123456";

        var saved = await store.SaveDraftAsync(draft, 1, "test");
        var published = await store.PublishAsync(saved["revision"]!.GetValue<int>(), "test");
        Assert.Equal("#123456", published["theme"]!["primary"]!.GetValue<string>());

        var rolledBack = await store.RollbackAsync(1, published["revision"]!.GetValue<int>(), "test");
        Assert.Equal("#32CBB8", rolledBack["theme"]!["primary"]!.GetValue<string>());
        Assert.NotEmpty(await store.GetHistoryAsync());
    }

    [Fact]
    public async Task UnsafeConfigurationIsRejected()
    {
        await using var db = new ForasakDbContext(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var store = new PostgresSiteConfigurationStore(db);
        var draft = await store.GetDraftAsync();
        draft["branding"]!.AsObject()["logoUrl"] = "javascript:alert(1)";

        await Assert.ThrowsAsync<InvalidOperationException>(() => store.SaveDraftAsync(draft, 1, "test"));
    }

    [Fact]
    public async Task HomeBlocksCanBePublishedReopenedAndRemoved()
    {
        await using var db = new ForasakDbContext(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var store = new PostgresSiteConfigurationStore(db);
        var draft = await store.GetDraftAsync();
        draft["home"] = JsonNode.Parse("""
            {"layoutVersion":2, "image":"/uploads/cover.webp","images":{"about":"/media/community.webp"},
             "title":{"ar":"فرصك","en":"Forasak"},"intro":{"ar":"","en":""},"accent":{"ar":"","en":""},
             "sections":[{"id":"custom-b3e37201-cef8-4a89-ab5a-85b8d91a25a3","visible":true,
              "custom":{"image":"","title":{"ar":"قسم","en":"Section"},"body":{"ar":"","en":""},"alt":{"ar":"","en":""}}}]}
            """);
        var sections = draft["home"]!["sections"]!.AsArray();
        sections.Add(sections[0]!.DeepClone());
        await Assert.ThrowsAsync<InvalidOperationException>(() => store.SaveDraftAsync(draft, 1, "test"));
        sections.RemoveAt(1);
        sections[0]!["custom"]!["image"] = "http://example.org/photo";
        await Assert.ThrowsAsync<InvalidOperationException>(() => store.SaveDraftAsync(draft, 1, "test"));
        sections[0]!["custom"]!["image"] = "/uploads/section.webp";
        await store.SaveDraftAsync(draft, 1, "test");
        await store.PublishAsync(2, "test");
        var reopened = await store.GetDraftAsync();
        Assert.Equal(3, reopened["revision"]!.GetValue<int>());
        reopened["home"]!["sections"]!.AsArray().Clear();
        await store.SaveDraftAsync(reopened, 3, "test");
        Assert.Single((await store.GetPublishedAsync())["home"]!["sections"]!.AsArray());
        await store.PublishAsync(4, "test");
        Assert.Empty((await store.GetPublishedAsync())["home"]!["sections"]!.AsArray());
    }
}
