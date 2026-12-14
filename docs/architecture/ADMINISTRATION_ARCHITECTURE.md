# Administration Architecture

The React administration shell is under `frontend/src/components.tsx` and feature modules under `frontend/src/features/administration/`. The appearance studio is a real form bound to `ConfigProvider`, which calls the server draft/publish API and displays validation and conflict errors.

The current dashboard tables use the typed development dataset for the original visual prototype resources. They are not represented as production CRUD. The site-configuration module is the only newly authorized administration capability currently wired end to end.

Before production, the same module boundary must be extended with authenticated ASP.NET Core Identity, PostgreSQL-backed resource repositories, server-side authorization policies, audit logging, and API-driven pagination. A local development header key is not a production authentication mechanism.
