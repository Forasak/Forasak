# ADR-001: Modular Monolith with Pragmatic Clean Architecture

- **Status**: Proposed
- **Date**: 2026-12-07
- **Context**: Zero infrastructure budget (`Azure F1`), single developer + AI agents, 1-month target launch (`D-12`).
- **Decision**: Structure Forasak as a single deployable ASP.NET Core 10 Modular Monolith (`Domain`, `Application`, `Infrastructure`, `Web`) organized internally by Vertical Slices.
- **Alternatives Considered**: Microservices (rejected: high operational/hosting cost, unnecessary network complexity); Transaction Script / Controllers-with-DbContext (rejected: harder to test and enforce draft/published invariants).
- **Consequences**: Fast local dev, single CI/CD pipeline, low memory footprint on Azure F1, clear boundaries for Codex vertical-slice tasks.
