namespace Forasak.Infrastructure.SiteConfiguration;

public sealed class ConfigurationConflictException(int currentRevision) : Exception($"Configuration changed. Current revision is {currentRevision}.")
{
    public int CurrentRevision { get; } = currentRevision;
}
