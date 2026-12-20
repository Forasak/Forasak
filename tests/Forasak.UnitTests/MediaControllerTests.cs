using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Infrastructure.Storage;
using Forasak.Web.Controllers;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.UnitTests;

public sealed class MediaControllerTests
{
    [Fact]
    public async Task UploadRejectsContentWithAnInvalidSignatureBeforeStorageCall()
    {
        await using var db = NewDb();
        var storage = new FakeStorage();
        await using var stream = new MemoryStream("not-a-png"u8.ToArray());
        var file = new FormFile(stream, 0, stream.Length, "file", "image.png") { Headers = new HeaderDictionary() };
        file.ContentType = "image/png";

        var result = await new MediaController(db, storage).Upload(file, "نص", "Alt", CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.False(storage.UploadCalled);
    }

    [Fact]
    public async Task DeleteRemovesMetadataOnlyAfterStorageDeletionSucceeds()
    {
        await using var db = NewDb();
        var storage = new FakeStorage();
        var asset = new MediaAsset { FileName = "guide.pdf", StoragePath = "https://project.supabase.co/storage/v1/object/public/forasak-media/media/guide.pdf", ContentType = "application/pdf", SizeBytes = 10, AltAr = "دليل", AltEn = "Guide" };
        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync();

        var result = await new MediaController(db, storage).Delete(asset.Id, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        Assert.Equal(asset.StoragePath, storage.DeletedPath);
        Assert.Empty(await db.MediaAssets.ToListAsync());
    }

    [Fact]
    public async Task ValidImagesAreStoredAsOptimizedWebpDerivatives()
    {
        await using var db = NewDb();
        var storage = new FakeStorage();
        await using var stream = new MemoryStream(Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="));
        var file = new FormFile(stream, 0, stream.Length, "file", "portrait.png") { Headers = new HeaderDictionary() };
        file.ContentType = "image/png";

        var result = await new MediaController(db, storage, new Forasak.Web.Services.MediaOptimizationService()).Upload(file, "نص", "Alt", CancellationToken.None);

        Assert.IsType<CreatedResult>(result);
        Assert.Equal("image/webp", storage.UploadContentType);
        Assert.Equal(".webp", storage.UploadExtension);
        Assert.NotNull(storage.UploadBytes);
        Assert.NotEmpty(storage.UploadBytes!);
    }

    private static ForasakDbContext NewDb() => new(new DbContextOptionsBuilder<ForasakDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private sealed class FakeStorage : IMediaStorage
    {
        public bool UploadCalled { get; private set; }
        public string? DeletedPath { get; private set; }
        public string? UploadContentType { get; private set; }
        public string? UploadExtension { get; private set; }
        public byte[]? UploadBytes { get; private set; }

        public async Task<StoredMediaObject> UploadAsync(Stream content, long length, string contentType, string extension, CancellationToken cancellationToken)
        {
            UploadCalled = true;
            UploadContentType = contentType;
            UploadExtension = extension;
            using var buffer = new MemoryStream();
            await content.CopyToAsync(buffer, cancellationToken);
            UploadBytes = buffer.ToArray();
            return new StoredMediaObject("media/test", "https://example.test/media/test");
        }

        public Task DeleteAsync(string path, CancellationToken cancellationToken)
        {
            DeletedPath = path;
            return Task.CompletedTask;
        }
    }
}
