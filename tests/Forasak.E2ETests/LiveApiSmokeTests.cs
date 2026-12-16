using System.Net;

namespace Forasak.E2ETests;

public sealed class LiveApiSmokeTests
{
    [Fact(Skip = "Requires an explicitly configured FORASAK_E2E_BASE_URL and is run by the live environment smoke workflow.")]
    public async Task ConfiguredServerExposesHealthAndProtectsAdminApi()
    {
        var baseUrl = Environment.GetEnvironmentVariable("FORASAK_E2E_BASE_URL");
        Assert.False(string.IsNullOrWhiteSpace(baseUrl));

        using var handler = new HttpClientHandler
        {
            ServerCertificateCustomValidationCallback = HttpClientHandler.DangerousAcceptAnyServerCertificateValidator
        };
        using var client = new HttpClient(handler) { BaseAddress = new Uri(baseUrl.TrimEnd('/') + "/") };

        var health = await client.GetAsync("healthz");
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);

        var config = await client.GetAsync("api/v1/site-config");
        Assert.Equal(HttpStatusCode.OK, config.StatusCode);

        var admin = await client.GetAsync("api/v1/admin/summary");
        Assert.Equal(HttpStatusCode.Unauthorized, admin.StatusCode);
    }
}
