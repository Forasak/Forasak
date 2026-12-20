using System.Net;
using Microsoft.Extensions.Configuration;

namespace Forasak.Infrastructure.Storage;

public interface IMediaStorage
{
    public Task<StoredMediaObject> UploadAsync(Stream content, long length, string contentType, string extension, CancellationToken cancellationToken);
    public Task DeleteAsync(string path, CancellationToken cancellationToken);
}

public sealed record StoredMediaObject(string Path, string PublicUrl);

public sealed class StorageNotConfiguredException : InvalidOperationException
{
    public StorageNotConfiguredException() : base("Supabase Storage is not configured for this environment.") { }
}

public sealed class SupabaseStorageService(HttpClient client, IConfiguration configuration) : IMediaStorage
{
    public async Task<StoredMediaObject> UploadAsync(Stream content, long length, string contentType, string extension, CancellationToken cancellationToken)
    {
        var settings = ReadSettings();
        var path = $"media/{DateTimeOffset.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{extension}";
        using var request = new HttpRequestMessage(HttpMethod.Post, $"{settings.Url}/storage/v1/object/{Uri.EscapeDataString(settings.Bucket)}/{path}")
        {
            Content = new StreamContent(content)
        };
        request.Content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(contentType);
        request.Content.Headers.ContentLength = length;
        request.Headers.TryAddWithoutValidation("Authorization", $"Bearer {settings.Key}");
        request.Headers.TryAddWithoutValidation("apikey", settings.Key);
        request.Headers.TryAddWithoutValidation("x-upsert", "false");
        using var response = await client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            var detail = await response.Content.ReadAsStringAsync(cancellationToken);
            throw new HttpRequestException($"Supabase Storage rejected the upload ({(int)response.StatusCode}): {detail[..Math.Min(detail.Length, 240)]}");
        }
        var publicBase = configuration["Supabase:PublicStorageBaseUrl"]?.TrimEnd('/') ?? $"{settings.Url}/storage/v1/object/public/{settings.Bucket}";
        return new StoredMediaObject(path, $"{publicBase}/{path}");
    }

    public async Task DeleteAsync(string path, CancellationToken cancellationToken)
    {
        var settings = ReadSettings();
        path = NormalizeObjectPath(path, settings.Url, settings.Bucket);
        if (string.IsNullOrWhiteSpace(path) || path.Contains("..", StringComparison.Ordinal))
        {
            throw new ArgumentException("The storage path is invalid.", nameof(path));
        }
        using var request = new HttpRequestMessage(HttpMethod.Delete, $"{settings.Url}/storage/v1/object/{Uri.EscapeDataString(settings.Bucket)}/{path}");
        request.Headers.TryAddWithoutValidation("Authorization", $"Bearer {settings.Key}");
        request.Headers.TryAddWithoutValidation("apikey", settings.Key);
        using var response = await client.SendAsync(request, cancellationToken);
        if (response.StatusCode != HttpStatusCode.NotFound && !response.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"Supabase Storage rejected the delete ({(int)response.StatusCode}).");
        }
    }

    private static string NormalizeObjectPath(string path, string url, string bucket)
    {
        var value = path.Trim();
        var publicPrefix = $"{url}/storage/v1/object/public/{bucket}/";
        if (value.StartsWith(publicPrefix, StringComparison.OrdinalIgnoreCase))
        {
            return value[publicPrefix.Length..];
        }

        return value.TrimStart('/');
    }

    private (string Url, string Key, string Bucket) ReadSettings()
    {
        var url = configuration["Supabase:Url"]?.TrimEnd('/');
        var key = configuration["Supabase:ServiceRoleKey"];
        var bucket = configuration["Supabase:StorageBucket"];
        if (string.IsNullOrWhiteSpace(url) || string.IsNullOrWhiteSpace(key) || string.IsNullOrWhiteSpace(bucket))
        {
            throw new StorageNotConfiguredException();
        }
        return (url, key, bucket);
    }
}
