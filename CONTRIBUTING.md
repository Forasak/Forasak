# Contributing to Forasak

Forasak is developed by the project owner/lead developer assisted by AI engineering and implementation agents (Google Antigravity and OpenAI Codex).

## Mandatory Rules

1. Read [AGENTS.md](AGENTS.md) before making any changes.
2. Never implement unapproved scope or silently alter stakeholder decisions (`D-01`–`D-12`).
3. Follow [docs/engineering/GIT_WORKFLOW.md](docs/engineering/GIT_WORKFLOW.md) and [docs/engineering/COMMIT_CONVENTIONS.md](docs/engineering/COMMIT_CONVENTIONS.md) (Conventional Commits).
4. Isolate concurrent AI-agent work using dedicated branches or Git worktrees.
5. Never commit secrets, `.env` files, connection strings, or private stakeholder documents.
6. All PRs must pass `dotnet build` (warnings as errors) and `dotnet test` before review.
