using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Forasak.Infrastructure.Storage;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Forasak.Web.Services;

namespace Forasak.Web.Controllers;

[ApiController, Authorize(Roles = "Admin"), Route("api/v1/admin/media")]
public sealed class MediaController(ForasakDbContext db, IMediaStorage storage, MediaOptimizationService? optimizer = null) : ControllerBase
{
    private const long MaxImageBytes = 5 * 1024 * 1024;
    private const long MaxPdfBytes = 20 * 1024 * 1024;
    private static readonly Dictionary<string, string> Allowed = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg", ["image/png"] = ".png", ["image/webp"] = ".webp", ["application/pdf"] = ".pdf"
    };

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? q, CancellationToken ct)
    {
        var query = db.MediaAssets.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(x => x.FileName.Contains(term) || x.AltAr.Contains(term) || x.AltEn.Contains(term) || x.ContentType.Contains(term));
        }

        return Ok(await query.OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, url = x.StoragePath, x.StoragePath, x.FileName, x.ContentType, x.SizeBytes, x.AltAr, x.AltEn, x.CreatedAt }).ToListAsync(ct));
    }

    [HttpPost, ValidateAntiForgeryToken]
    [RequestSizeLimit(MaxPdfBytes + 65536)]
    [Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("media-upload")]
    public async Task<IActionResult> Upload(IFormFile file, [FromForm] string altAr, [FromForm] string altEn, CancellationToken ct)
    {
        if (file.Length <= 0 || !Allowed.TryGetValue(file.ContentType, out var extension))
        {
            return BadRequest(new ProblemDetails { Title = "Only JPEG, PNG, WebP and PDF files are allowed.", Status = 400 });
        }
        var max = file.ContentType == "application/pdf" ? MaxPdfBytes : MaxImageBytes;
        if (file.Length > max)
        {
            return BadRequest(new ProblemDetails { Title = $"File exceeds the {max / 1024 / 1024} MB limit.", Status = 400 });
        }
        if (string.IsNullOrWhiteSpace(altAr) || string.IsNullOrWhiteSpace(altEn))
        {
            return BadRequest(new ProblemDetails { Title = "Arabic and English alt text are required.", Status = 400 });
        }
        await using var stream = file.OpenReadStream();
        var signature = new byte[12];
        var read = await stream.ReadAsync(signature, ct);
        if (!ValidSignature(file.ContentType, signature, read))
        {
            return BadRequest(new ProblemDetails { Title = "The file signature does not match its declared type.", Status = 400 });
        }
        stream.Position = 0;
        StoredMediaObject stored;
        var uploadStream = (Stream)stream;
        MemoryStream? optimizedStream = null;
        var uploadContentType = file.ContentType;
        var uploadExtension = extension;
        var uploadLength = file.Length;
        try
        {
            if (optimizer is not null && file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
            {
                var optimized = await optimizer.OptimizeImageAsync(stream, ct);
                optimizedStream = new MemoryStream(optimized.Bytes, writable: false);
                uploadStream = optimizedStream;
                uploadContentType = optimized.ContentType;
                uploadExtension = optimized.Extension;
                uploadLength = optimized.Bytes.LongLength;
            }
            stored = await storage.UploadAsync(uploadStream, uploadLength, uploadContentType, uploadExtension, ct);
        }
        catch (InvalidDataException exception)
        {
            return BadRequest(new ProblemDetails { Title = "The image could not be optimized.", Detail = exception.Message, Status = 400 });
        }
        catch (StorageNotConfiguredException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Media storage is not configured.", Detail = exception.Message, Status = 503 });
        }
        catch (HttpRequestException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, new ProblemDetails { Title = "Media storage is temporarily unavailable.", Status = 502 });
        }
        finally
        {
            optimizedStream?.Dispose();
        }
        var asset = new MediaAsset { FileName = Path.GetFileNameWithoutExtension(file.FileName) + uploadExtension, StoragePath = stored.PublicUrl, ContentType = uploadContentType, SizeBytes = uploadLength, AltAr = altAr.Trim(), AltEn = altEn.Trim() };
        db.MediaAssets.Add(asset); await db.SaveChangesAsync(ct); return Created(asset.StoragePath, new { asset.Id, url = asset.StoragePath, asset.ContentType, asset.SizeBytes, asset.AltAr, asset.AltEn });
    }

    [HttpDelete("{id:guid}"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var asset = await db.MediaAssets.SingleOrDefaultAsync(x => x.Id == id, ct);
        if (asset is null)
        {
            return NotFound();
        }

        try
        {
            await storage.DeleteAsync(asset.StoragePath, ct);
        }
        catch (StorageNotConfiguredException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new ProblemDetails { Title = "Media storage is not configured.", Detail = exception.Message, Status = 503 });
        }
        catch (HttpRequestException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, new ProblemDetails { Title = "Media storage is temporarily unavailable.", Status = 502 });
        }

        db.MediaAssets.Remove(asset);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static bool ValidSignature(string contentType, byte[] bytes, int length)
    {
        if (contentType == "image/jpeg")
        {
            return length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF;
        }
        if (contentType == "image/png")
        {
            return length >= 8 && bytes.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A });
        }
        if (contentType == "image/webp")
        {
            return length >= 12 && bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) && bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8);
        }
        return contentType == "application/pdf" && length >= 4 && bytes.AsSpan(0, 4).SequenceEqual("%PDF"u8);
    }
}
