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
}
