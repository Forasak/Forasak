namespace Forasak.Web.Services;

public static class UrlSafety
{
    public static bool IsAllowed(string? value, bool allowRelative = true)
        => TryNormalize(value, out _, allowRelative);

    public static bool TryNormalize(string? value, out string? normalized, bool allowRelative = true)
    {
        normalized = null;
        if (string.IsNullOrWhiteSpace(value))
        {
            return true;
        }

        // Copying an image URL from a browser or a document can introduce line
        // breaks/tabs. They are not meaningful URL characters, so remove them
        // before parsing while still rejecting other control characters.
        var candidate = string.Concat(value.Trim().Where(character => !char.IsWhiteSpace(character)));
        if (candidate.Any(char.IsControl))
        {
            return false;
        }
        if (allowRelative && candidate.StartsWith('/') && !candidate.Contains('\\') && !candidate.StartsWith("//", StringComparison.Ordinal))
        {
            normalized = candidate;
            return true;
        }

        if (Uri.TryCreate(candidate, UriKind.Absolute, out var absolute))
        {
            if (absolute.Scheme is not "http" and not "https" || string.IsNullOrWhiteSpace(absolute.Host))
            {
                return false;
            }

            normalized = candidate;
            return true;
        }

        return false;
    }

    public static bool AreAllowed(IEnumerable<string>? values)
        => values is null || values.All(value => IsAllowed(value, allowRelative: false));

    public static string? Normalize(string? value)
        => TryNormalize(value, out var normalized) ? normalized : value?.Trim();
}
