using Npgsql;

namespace Forasak.Web.Services;

public static class ProductionSettings
{
    public static bool IsOrigin(string? value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var url) &&
        url.Scheme == Uri.UriSchemeHttps && !url.IsLoopback &&
        url.UserInfo.Length == 0 && string.Equals(value, url.GetLeftPart(UriPartial.Authority), StringComparison.OrdinalIgnoreCase);

    public static void Validate(IConfiguration config, string connection)
    {
        foreach (var field in new[] { "Public:BaseUrl", "Email:PublicApiUrl", "Email:PublicSiteUrl", "Supabase:Url" })
        {
            if (!IsOrigin(config[field]))
            {
                throw new InvalidOperationException($"{field} must be an HTTPS origin without a trailing slash.");
            }
        }
        if (config["AllowedHosts"] is not { Length: > 0 } hosts || hosts.Contains('*') ||
            string.IsNullOrWhiteSpace(config["Supabase:ServiceRoleKey"]) ||
            string.IsNullOrWhiteSpace(config["Supabase:StorageBucket"]))
        {
            throw new InvalidOperationException("Specify AllowedHosts and the Supabase storage bucket and server key.");
        }
        var database = new NpgsqlConnectionStringBuilder(connection);
        if (database.SslMode != SslMode.VerifyFull || database.IncludeErrorDetail || database.LogParameters)
        {
            throw new InvalidOperationException("Use SSL Mode=VerifyFull and disable database detail and parameter logging.");
        }
        if (config["Email:Provider"] is not string provider ||
            !(provider.Equals("AppsScript", StringComparison.OrdinalIgnoreCase) || provider.Equals("Smtp", StringComparison.OrdinalIgnoreCase)) ||
            !Uri.TryCreate(config["Email:BrandImageUrl"], UriKind.Absolute, out var image) ||
            image.Scheme != Uri.UriSchemeHttps || image.UserInfo.Length != 0)
        {
            throw new InvalidOperationException("Specify Smtp or AppsScript and a public HTTPS brand image.");
        }
    }
}
