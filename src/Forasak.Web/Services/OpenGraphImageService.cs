using Forasak.Domain.Entities;
using Forasak.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using SkiaSharp;
using SkiaSharp.HarfBuzz;

namespace Forasak.Web.Services;

public sealed class OpenGraphImageService(ForasakDbContext db, IWebHostEnvironment environment)
{
    private const int Width = 1200;
    private const int Height = 630;

    public async Task<byte[]?> CreateTeamCardAsync(string slug, CancellationToken cancellationToken)
    {
        var member = await db.TeamMembers.AsNoTracking()
            .Where(x => x.Slug == slug && x.Status == PublishStatus.Published)
            .Select(x => new CardCopy(x.NameAr, x.NameEn, x.RoleAr, x.RoleEn, "TEAM", "الفريق"))
            .SingleOrDefaultAsync(cancellationToken);

        return member is null ? null : Render(member);
    }

    public async Task<byte[]?> CreateStoryCardAsync(string slug, CancellationToken cancellationToken)
    {
        var story = await db.StoryItems.AsNoTracking()
            .Where(x => x.Slug == slug && x.Status == PublishStatus.Published)
            .Select(x => new CardCopy(x.TitleAr, x.TitleEn, x.SummaryAr, x.SummaryEn, "STORY", "قصة"))
            .SingleOrDefaultAsync(cancellationToken);

        return story is null ? null : Render(story);
    }

    private byte[] Render(CardCopy copy)
    {
        using var typeface = SKTypeface.FromFile(ResolveFontPath());
        using var surface = SKSurface.Create(new SKImageInfo(Width, Height, SKColorType.Rgba8888, SKAlphaType.Premul));
        var canvas = surface.Canvas;
        canvas.Clear(new SKColor(245, 242, 237));

        using var navyPaint = new SKPaint { Color = new SKColor(27, 38, 59), IsAntialias = true };
        using var turquoisePaint = new SKPaint { Color = new SKColor(77, 208, 190), IsAntialias = true };
        using var yellowPaint = new SKPaint { Color = new SKColor(244, 175, 66), IsAntialias = true };
        using var whitePaint = new SKPaint { Color = SKColors.White, IsAntialias = true };
        using var mutedPaint = new SKPaint { Color = new SKColor(218, 226, 230), IsAntialias = true };
        using var font = new SKFont(typeface);
        using var shaper = new SKShaper(typeface);

        canvas.DrawRoundRect(new SKRect(42, 42, Width - 42, Height - 42), 36, 36, navyPaint);
        canvas.DrawCircle(1050, 108, 145, turquoisePaint);
        canvas.DrawCircle(1110, 535, 94, yellowPaint);
        canvas.DrawRoundRect(new SKRect(90, 94, 310, 150), 22, 22, turquoisePaint);

        DrawShaped(canvas, shaper, font, whitePaint, "FORASAK", 124, 131, 26, SKTextAlign.Left);
        DrawShaped(canvas, shaper, font, mutedPaint, copy.LabelEn, 1080, 155, 24, SKTextAlign.Right);
        DrawShaped(canvas, shaper, font, mutedPaint, copy.LabelAr, 1080, 190, 25, SKTextAlign.Right);

        var title = TrimForCard(copy.TitleAr);
        DrawShaped(canvas, shaper, font, whitePaint, title, 1080, 330, 62, SKTextAlign.Right);
        DrawShaped(canvas, shaper, font, mutedPaint, TrimForCard(copy.TitleEn), 1080, 382, 25, SKTextAlign.Right);
        DrawShaped(canvas, shaper, font, turquoisePaint, TrimForCard(copy.SubtitleAr), 1080, 465, 30, SKTextAlign.Right);
        DrawShaped(canvas, shaper, font, mutedPaint, TrimForCard(copy.SubtitleEn), 1080, 505, 22, SKTextAlign.Right);

        using var image = surface.Snapshot();
        using var encoded = image.Encode(SKEncodedImageFormat.Png, 96);
        return encoded.ToArray();
    }

    private string ResolveFontPath()
    {
        var roots = new[] { environment.ContentRootPath, Directory.GetCurrentDirectory(), AppContext.BaseDirectory }
            .Where(path => !string.IsNullOrWhiteSpace(path))
            .SelectMany(AncestorDirectories)
            .Distinct(StringComparer.OrdinalIgnoreCase);
        var candidates = new[] { Path.Combine(environment.WebRootPath ?? string.Empty, "fonts", "Cairo-700.ttf") }
            .Concat(roots.Select(path => Path.Combine(path, "frontend", "public", "fonts", "Cairo-700.ttf")))
            .Concat(roots.Select(path => Path.Combine(path, "wwwroot", "fonts", "Cairo-700.ttf")));

        var path = candidates.FirstOrDefault(File.Exists);
        return path ?? throw new FileNotFoundException("The Cairo font required for social cards was not deployed.", "Cairo-700.ttf");
    }

    private static IEnumerable<string> AncestorDirectories(string path)
    {
        var current = new DirectoryInfo(Path.GetFullPath(path));
        while (current is not null)
        {
            yield return current.FullName;
            current = current.Parent;
        }
    }

    private static void DrawShaped(SKCanvas canvas, SKShaper shaper, SKFont font, SKPaint paint, string text, float x, float y, float size, SKTextAlign align)
    {
        font.Size = size;
        canvas.DrawShapedText(shaper, text, x, y, align, font, paint);
    }

    private static string TrimForCard(string value)
    {
        var normalized = string.Join(' ', value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return normalized.Length <= 52 ? normalized : normalized[..49] + "…";
    }

    private sealed record CardCopy(string TitleAr, string TitleEn, string SubtitleAr, string SubtitleEn, string LabelEn, string LabelAr);
}
