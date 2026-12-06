# Coding & C# Guidelines

1. **Compiler & Analyzer Enforcement**: `Directory.Build.props` enforces `Nullable=enable`, `ImplicitUsings=enable`, `TreatWarningsAsErrors=true`, `AnalysisLevel=latest-recommended`, and `EnforceCodeStyleInBuild=true`.
2. **File-Scoped Namespaces**: Always use `namespace Forasak.Domain.Entities;`.
3. **Async Discipline**: All I/O (EF Core, HTTP, SMTP, file storage) must be `async`/`await`, accept `CancellationToken cancellationToken = default`, and never block with `.Result` or `.Wait()`.
4. **EF Core Discipline**:
   - Public read queries must use `.AsNoTracking()` and project directly to DTOs (`Select(...)`) rather than loading full entities.
   - Never expose EF Core entities directly from Controllers or Razor Views.
   - Prevent N+1 queries; use explicit joins or `Include` only when projecting needed columns.
5. **Small, Focused Functions**: Keep handlers single-purpose with early returns and explicit validation.
6. **XML Docstrings**: Document public interfaces, domain invariants, and non-obvious business rules.
