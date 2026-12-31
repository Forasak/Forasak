# Phase 1 · Reliability rehearsal

## Local run

Use a disposable local PostgreSQL 17 instance with permission to create databases, matching PostgreSQL client tools on PATH, .NET 10, Node 24 and Python 3.11+. Run from the repository root. The harness fixes all network destinations to loopback and creates two randomly named databases. Do not use a tunnel or production credentials. Keep ports 5634 and 5525 free.

```sh
dotnet restore
dotnet build --no-restore -p:RunPostgresIntegration=true
PGUSER=postgres PGPORT=5432 python3 tests/operations/drill.py
```

Supply PGPASSWORD through the environment only if required by the local instance. The harness starts its own API in a temporary content root. It checks health, private response headers, CORS, authorization, CSRF, the app's local SMTP path and duplicate consent. Node tests the Apps Script logic with simulated Google services. A local OTLP receiver checks trace correlation, metric names and omission of a marker placed in search and unsubscribe URLs. The harness stops the worker before backup, restores to a separate database, compares every application row, migration history, index definitions and local media bytes, and removes the test databases and archives. It deliberately leaves production untouched.

## Local evidence

PostgreSQL 17.12, Debug API, full trace sampling, 3,000 synthetic content records with 1,000 published. Short bursts rotate across catalogue, configuration, team and news. Every response must have HTTP 200 and valid JSON. Readiness is checked after each burst.

| Clients | Requests | Throughput per second | p95 ms |
| --- | ---: | ---: | ---: |
| 1 | 20 | 26 | 74.8 |
| 8 | 160 | 179 | 103.1 |
| 24 | 240 | 295 | 146.1 |
| 1 | 20 | 66 | 43.8 |

The observed run completed 440 requests and verified 19 restored tables plus index definitions and media. These are local measurements. The test does not characterize Azure cold starts, sustained saturation or the production recovery time.

## Operational signals

- JSON console events 4400 and 4401 report route templates, status, elapsed time and W3C trace ID. Correlate the X-Trace-Id response header with logs. Treat external trace IDs as untrusted. Application events omit query values, authorization, cookies and bodies. Restrict infrastructure log access independently.
- Export is off by default. In an isolated environment configure Telemetry__Enabled=true, OTEL_EXPORTER_OTLP_ENDPOINT to a trusted HTTPS collector and OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf. Use OTEL_EXPORTER_OTLP_HEADERS only in secret storage. The default trace sample ratio is 0.05. Use Telemetry__SampleRatio=1 only for a controlled test. Never set OTLP signal-specific endpoint overrides to untrusted destinations.
- Trace spans cover routed requests, asynchronous EF reads and non-query commands, worker delivery and HTTP dependencies. Metrics include forasak.http.duration in seconds, forasak.db.failures and forasak.mail.attempts. The latter covers inquiry and welcome attempts. It does not prove inbox delivery.
- Suggested initial alerts after baseline validation are three failed readiness probes, repeated 5xx above 1% over five minutes with at least 100 requests, p95 above 1.5 seconds over ten minutes, and any Review or Exhausted mail outcome. Check demand, deployment timestamps, database health and provider status before restarting. No external alerts are provisioned by this branch.

## Mail recovery

Deploy the relay and API as a matched pair in staging first. A fresh relay URL avoids breaking older clients. Keep the sender account official. An inquiry ID remains stable across retries. A welcome ID includes the consent time so renewed consent can receive a new message. Each manual broadcast submission is distinct. Receipt metadata is stored in Apps Script properties without address or body. Completed receipts are eligible for cleanup after seven days. An uncertain send stays pending for manual review. Review script property usage and Google quotas before scaling.

If a send becomes uncertain, pause retries, match the opaque ID with the provider's send history and inspect the corresponding inquiry or welcome attempt. Confirm delivery before marking a receipt sent. Only clear a pending receipt for a verified non-delivery with operator approval and current consent. Never bulk replay. The lock and receipts protect one deployment project. SMTP, separate projects, renewed submissions and retries after retention do not have an exactly-once guarantee.

## Production recovery checklist for a future authorized exercise

1. Agree recovery point and time targets with the owner. Check scheduled backups and retention in the actual account. Back up object storage separately, including paths and metadata. Preserve access to the matching Data Protection keys so links can be validated.
2. Choose a trusted recovery point. Stop writes and outbound delivery before cutover. Preserve the original system and record the application commit and schema revision.
3. Restore into an isolated target. Verify roles, grants, constraints, migration history, row counts, sampled content, assets and consent states. The local drill skips ownership and grants and uses local storage.
4. Test sign-in, public visibility, health and unsubscribe with a local mail sink. Reconcile pending mail before enabling workers. Obtain approval before switching traffic. Revert to the preserved target if integrity or readiness fails. Record actual recovery time, data gap and remediation.
