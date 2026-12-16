using System.Text.Json.Nodes;

namespace Forasak.Application.SiteConfiguration;

public interface ISiteConfigurationStore
{
    public Task<JsonObject> GetPublishedAsync(CancellationToken cancellationToken = default);
    public Task<JsonObject> GetDraftAsync(CancellationToken cancellationToken = default);
    public Task<IReadOnlyList<JsonObject>> GetHistoryAsync(CancellationToken cancellationToken = default);
    public Task DeleteHistoryAsync(int revision, CancellationToken cancellationToken = default);
    public Task<JsonObject> SaveDraftAsync(JsonObject configuration, int expectedRevision, string actor, CancellationToken cancellationToken = default);
    public Task<JsonObject> PublishAsync(int expectedRevision, string actor, CancellationToken cancellationToken = default);
    public Task<JsonObject> RollbackAsync(int revision, int expectedRevision, string actor, CancellationToken cancellationToken = default);
}
