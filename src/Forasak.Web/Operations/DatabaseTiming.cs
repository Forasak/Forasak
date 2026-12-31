using System.Data.Common;
using System.Diagnostics;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Forasak.Web.Operations;

// EF supplies precise timings. Export only the command category and duration.
public sealed class DatabaseTiming : DbCommandInterceptor
{
    private static void Record(CommandEndEventData data, bool failed = false)
    {
        if (failed) { Telemetry.DatabaseErrors.Add(1); }
        if (!Telemetry.Source.HasListeners() || Activity.Current is not { } parent) { return; }
        using var span = Telemetry.Source.StartActivity("database.command", ActivityKind.Client,
            parent.Context, startTime: data.StartTime);
        span?.SetTag("db.system.name", "postgresql").SetTag("operation", data.ExecuteMethod.ToString());
        if (failed) { span?.SetStatus(ActivityStatusCode.Error); }
        span?.SetEndTime((data.StartTime + data.Duration).UtcDateTime);
    }

    public override ValueTask<DbDataReader> ReaderExecutedAsync(DbCommand command, CommandExecutedEventData eventData,
        DbDataReader result, CancellationToken cancellationToken = default)
    {
        Record(eventData);
        return ValueTask.FromResult(result);
    }

    public override ValueTask<int> NonQueryExecutedAsync(DbCommand command, CommandExecutedEventData eventData,
        int result, CancellationToken cancellationToken = default)
    {
        Record(eventData);
        return ValueTask.FromResult(result);
    }

    public override Task CommandFailedAsync(DbCommand command, CommandErrorEventData eventData, CancellationToken cancellationToken = default)
    {
        Record(eventData, true);
        return Task.CompletedTask;
    }
}
