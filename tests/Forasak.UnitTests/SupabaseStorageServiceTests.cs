using System.Net;
using Forasak.Infrastructure.Storage;
using Microsoft.Extensions.Configuration;

namespace Forasak.UnitTests;

public sealed class SupabaseStorageServiceTests
{
    [Fact]
    public async Task UploadUsesServerSideHeadersAndReturnsConfiguredPublicUrl()
    {
        var handler = new CaptureHandler(HttpStatusCode.OK);
        var service = NewService(handler, new Dictionary<string, string?>
        {
            ["Supabase:Url"] = "https://storage.example.test",
            ["Supabase:ServiceRoleKey"] = "server-only-key",
            ["Supabase:StorageBucket"] = "forasak-media",
            ["Supabase:PublicStorageBaseUrl"] = "https://cdn.example.test/forasak-media",
        });

        await using var content = new MemoryStream("pdf bytes"u8.ToArray());
        var stored = await service.UploadAsync(content, content.Length, "application/pdf", ".pdf", CancellationToken.None);

        Assert.StartsWith("media/", stored.Path);
        Assert.Matches(@"^https://cdn\.example\.test/forasak-media/media/\d{4}/\d{2}/[0-9a-f]{32}\.pdf$", stored.PublicUrl);
        Assert.Equal(HttpMethod.Post, handler.Request?.Method);
        Assert.Contains("/storage/v1/object/forasak-media/media/", handler.Request?.RequestUri?.AbsoluteUri);
        Assert.Equal("Bearer server-only-key", handler.Request?.Headers.Authorization?.ToString());
        Assert.Equal("server-only-key", handler.Request?.Headers.GetValues("apikey").Single());
        Assert.Equal("pdf bytes", System.Text.Encoding.UTF8.GetString(handler.Body!));
    }

    [Fact]
    public async Task DeleteNormalizesPublicUrlAndTreatsMissingObjectAsSuccess()
    {
        var handler = new CaptureHandler(HttpStatusCode.NotFound);
        var service = NewService(handler, Config());

        await service.DeleteAsync("https://storage.example.test/storage/v1/object/public/forasak-media/media/old.pdf", CancellationToken.None);

        Assert.Equal(HttpMethod.Delete, handler.Request?.Method);
        Assert.Equal("https://storage.example.test/storage/v1/object/forasak-media/media/old.pdf", handler.Request?.RequestUri?.AbsoluteUri);
    }

    [Fact]
    public async Task MissingConfigurationFailsBeforeAnyNetworkCall()
    {
        var handler = new CaptureHandler(HttpStatusCode.OK);
        var service = NewService(handler, new Dictionary<string, string?>());

        await Assert.ThrowsAsync<StorageNotConfiguredException>(() => service.DeleteAsync("media/file.pdf", CancellationToken.None));

        Assert.Null(handler.Request);
    }

    [Fact]
    public async Task TraversalPathIsRejectedBeforeDelete()
    {
        var handler = new CaptureHandler(HttpStatusCode.OK);
        var service = NewService(handler, Config());

        await Assert.ThrowsAsync<ArgumentException>(() => service.DeleteAsync("media/../private.txt", CancellationToken.None));

        Assert.Null(handler.Request);
    }

    private static SupabaseStorageService NewService(CaptureHandler handler, IDictionary<string, string?> values)
        => new(new HttpClient(handler), new ConfigurationBuilder().AddInMemoryCollection(values).Build());

    private static Dictionary<string, string?> Config() => new()
    {
        ["Supabase:Url"] = "https://storage.example.test",
        ["Supabase:ServiceRoleKey"] = "server-only-key",
        ["Supabase:StorageBucket"] = "forasak-media",
    };

    private sealed class CaptureHandler(HttpStatusCode status) : HttpMessageHandler
    {
        public HttpRequestMessage? Request { get; private set; }
        public byte[]? Body { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Request = request;
            Body = request.Content is null ? null : await request.Content.ReadAsByteArrayAsync(cancellationToken);
            return new HttpResponseMessage(status) { RequestMessage = request, Content = new StringContent("storage response") };
        }
    }
}
