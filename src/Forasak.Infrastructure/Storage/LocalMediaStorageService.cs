using Microsoft.Extensions.Hosting;

namespace Forasak.Infrastructure.Storage;

/// <summary>
/// Development-only media storage so local authoring works without provisioning
/// an external provider. Production registration remains Supabase-only.
/// </summary>
public sealed class LocalMediaStorageService(IHostEnvironment environment) : IMediaStorage
{
    private const string PublicPrefix = "/uploads/media/";

    public async Task<StoredMediaObject> UploadAsync(Stream content, long length, string contentType, string extension, CancellationToken cancellationToken)
    {
        var relativePath = $"{DateTimeOffset.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        var fullPath = Resolve(relativePath);
        Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);
        await using var destination = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 64 * 1024, FileOptions.Asynchronous | FileOptions.SequentialScan);
        await content.CopyToAsync(destination, cancellationToken);
        return new StoredMediaObject(relativePath, $"{PublicPrefix}{relativePath.Replace('\\', '/')}");
    }

    public Task DeleteAsync(string path, CancellationToken cancellationToken)
    {
        var value = path.Trim();
        if (value.StartsWith(PublicPrefix, StringComparison.OrdinalIgnoreCase))
        {
            value = value[PublicPrefix.Length..];
        }

        var fullPath = Resolve(value);
        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }
        return Task.CompletedTask;
    }

    private string Resolve(string relativePath)
    {
        var root = Path.GetFullPath(Path.Combine(environment.ContentRootPath, "wwwroot", "uploads", "media"));
        var normalized = relativePath.Replace('/', Path.DirectorySeparatorChar).Replace('\\', Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(root, normalized));
        var rootWithSeparator = root.EndsWith(Path.DirectorySeparatorChar) ? root : root + Path.DirectorySeparatorChar;
        if (!fullPath.StartsWith(rootWithSeparator, StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("The local media path is invalid.", nameof(relativePath));
        }
        return fullPath;
    }
}
