using SkiaSharp;

namespace Forasak.Web.Services;

public sealed record OptimizedMedia(byte[] Bytes, string ContentType, string Extension);

public sealed class MediaOptimizationService
{
    private const int MaxDimension = 2000;
    private const long MaxPixels = 24_000_000;

    public async Task<OptimizedMedia> OptimizeImageAsync(Stream source, CancellationToken cancellationToken)
    {
        await using var buffer = new MemoryStream();
        await source.CopyToAsync(buffer, cancellationToken);
        buffer.Position = 0;

        using var codec = SKCodec.Create(buffer) ?? throw new InvalidDataException("Invalid image.");
        var info = codec.Info;
        if ((long)info.Width * info.Height > MaxPixels || Math.Max(info.Width, info.Height) > 12000)
        {
            throw new InvalidDataException("The image dimensions are too large.");
        }

        using var bitmap = SKBitmap.Decode(codec) ?? throw new InvalidDataException("The image could not be decoded.");
        var scale = Math.Min(1d, MaxDimension / (double)Math.Max(bitmap.Width, bitmap.Height));
        var target = new SKSizeI(Math.Max(1, (int)Math.Round(bitmap.Width * scale)), Math.Max(1, (int)Math.Round(bitmap.Height * scale)));
        using var resized = bitmap.Resize(target, SKSamplingOptions.Default);
        using var image = SKImage.FromBitmap(resized ?? bitmap);
        using var encoded = image.Encode(SKEncodedImageFormat.Webp, 82) ?? throw new InvalidDataException("The image could not be encoded.");
        return new OptimizedMedia(encoded.ToArray(), "image/webp", ".webp");
    }
}
