using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Forasak.Web.Controllers;

[ApiController, Authorize(Roles = "Admin"), Route("api/v1/admin/media")]
public sealed class MediaController(ForasakDbContext db, IWebHostEnvironment environment) : ControllerBase
{
    private const long MaxImageBytes = 5 * 1024 * 1024;
    private const long MaxPdfBytes = 20 * 1024 * 1024;
    private static readonly Dictionary<string, string> Allowed = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg", ["image/png"] = ".png", ["image/webp"] = ".webp", ["application/pdf"] = ".pdf"
    };

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct) => Ok(await db.MediaAssets.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.FileName, x.StoragePath, x.ContentType, x.SizeBytes, x.AltAr, x.AltEn, x.CreatedAt }).ToListAsync(ct));

    [HttpPost, ValidateAntiForgeryToken]
    [RequestSizeLimit(MaxPdfBytes)]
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
        var directory = Path.Combine(environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"), "uploads"); Directory.CreateDirectory(directory);
        var name = $"{Guid.NewGuid():N}{extension}"; var fullPath = Path.Combine(directory, name);
        await using (var stream = System.IO.File.Create(fullPath))
        {
            await file.CopyToAsync(stream, ct);
        }
        var asset = new MediaAsset { FileName = Path.GetFileName(file.FileName), StoragePath = $"/uploads/{name}", ContentType = file.ContentType, SizeBytes = file.Length, AltAr = altAr.Trim(), AltEn = altEn.Trim() };
        db.MediaAssets.Add(asset); await db.SaveChangesAsync(ct); return Created(asset.StoragePath, new { asset.Id, url = asset.StoragePath, asset.ContentType, asset.SizeBytes, asset.AltAr, asset.AltEn });
    }
}
