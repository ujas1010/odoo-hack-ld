## GlobeTrotter

This repository is the implementation base for **GlobeTrotter**, a personalized multi-city travel-planning platform. The full documentation system lives in [`docs/`](./docs); start at [`docs/documentation-index.md`](./docs/documentation-index.md).

Central domain hierarchy (preserved across all features):

```
User → Trip → Stop → PlannedActivity  (← Activity / City)
                        → Expense → Budget → Visualization → Sharing / Copy
```

Key entry points for contributors and AI agents:

- [`docs/documentation-index.md`](./docs/documentation-index.md) — reading paths and task profiles
- [`docs/system-architecture.md`](./docs/system-architecture.md) — canonical architecture
- [`docs/repository-map.md`](./docs/repository-map.md) — concept-to-file mapping for this monorepo
- [`docs/roadmap.md`](./docs/roadmap.md) — phased build order

Canonical sources of truth: API contracts live in `packages/shared/src/config/api-routes.ts` and `packages/shared/src/schemas/`; the data model lives in `apps/api/prisma/schema.prisma`. Documentation references these — it never restates them.