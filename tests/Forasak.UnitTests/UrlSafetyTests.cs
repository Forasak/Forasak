using Forasak.Web.Services;

namespace Forasak.UnitTests;

public sealed class UrlSafetyTests
{
    [Theory]
    [InlineData("https://example.com/profile", true)]
    [InlineData("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcExample123&usqp=CAU", true)]
    [InlineData("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcExample123\r\n&usqp=CAU", true)]
    [InlineData("/media/image.webp", true)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("data:text/html,<script>alert(1)</script>", false)]
    [InlineData("//evil.example/path", false)]
    public void AllowsOnlySafeHttpOrSitePathUrls(string value, bool expected)
        => Assert.Equal(expected, UrlSafety.IsAllowed(value));

    [Fact]
    public void ProfessionalLinksRequireAbsoluteHttpUrls()
    {
        Assert.True(UrlSafety.AreAllowed(["https://example.com"]));
        Assert.False(UrlSafety.AreAllowed(["/internal-profile"]));
        Assert.False(UrlSafety.AreAllowed(["javascript:alert(1)"]));
    }

    [Fact]
    public void NormalizationRemovesClipboardWhitespaceWithoutChangingTheImageUrl()
    {
        Assert.True(UrlSafety.TryNormalize(" https://example.com/image.png\t", out var normalized));
        Assert.Equal("https://example.com/image.png", normalized);
    }
}
