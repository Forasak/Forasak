using Forasak.Web.Services;
using Microsoft.Extensions.Configuration;

namespace Forasak.UnitTests;

public sealed class ProductionSettingsTests
{
    [Theory]
    [InlineData("https://forasak.github.io", true)]
    [InlineData("https://forasak.github.io/Forasak", false)]
    [InlineData("http://example.com", false)]
    [InlineData("https://localhost", false)]
    [InlineData("*", false)]
    public void ValidatesOrigins(string origin, bool accepted)
    {
        Assert.Equal(accepted, ProductionSettings.IsOrigin(origin));
    }

    [Fact]
    public void ProductionRequiresVerifiedDatabaseAndPrivateDiagnostics()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Public:BaseUrl"] = "https://example.org",
            ["Email:PublicApiUrl"] = "https://api.example.org",
            ["Email:PublicSiteUrl"] = "https://example.org",
            ["Email:BrandImageUrl"] = "https://example.org/logo.webp",
            ["Email:Provider"] = "Smtp",
            ["Supabase:Url"] = "https://example.supabase.co",
            ["Supabase:ServiceRoleKey"] = "test",
            ["Supabase:StorageBucket"] = "public-images",
            ["AllowedHosts"] = "api.example.org"
        }).Build();
        ProductionSettings.Validate(config, "Host=example.org;SSL Mode=VerifyFull");
        Assert.Throws<InvalidOperationException>(() => ProductionSettings.Validate(config, "Host=example.org;SSL Mode=Disable"));
        Assert.Throws<InvalidOperationException>(() => ProductionSettings.Validate(config, "Host=example.org;SSL Mode=VerifyFull;Include Error Detail=true"));
    }
}
