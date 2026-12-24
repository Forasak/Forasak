using System.Net;

namespace Forasak.E2ETests;

public sealed class LiveApiSmokeTests
{
    [LiveFact]
    public async Task ConfiguredServerExposesHealthAndProtectsAdminApi()
    {
        var baseUrl = Environment.GetEnvironmentVariable("FORASAK_E2E_BASE_URL");
        Assert.False(string.IsNullOrWhiteSpace(baseUrl));

        using var client = new HttpClient { BaseAddress = new Uri(baseUrl.TrimEnd('/') + "/") };
        using var alive = await client.GetAsync("livez");
        Assert.Equal(HttpStatusCode.OK, alive.StatusCode);

        var health = await client.GetAsync("healthz");
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);

        var config = await client.GetAsync("api/v1/site-config");
        Assert.Equal(HttpStatusCode.OK, config.StatusCode);

        var admin = await client.GetAsync("api/v1/admin/summary");
        Assert.Equal(HttpStatusCode.Unauthorized, admin.StatusCode);
    }
}

internal sealed class LiveFactAttribute : FactAttribute
{
    public LiveFactAttribute()
    {
        if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("FORASAK_E2E_BASE_URL")))
        {
            Skip = "Set FORASAK_E2E_BASE_URL to run the live smoke checks.";
        }
    }
}
