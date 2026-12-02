# Project memory

## Product intent & audience

- **Olympus Mall**: a mall management application for managing a single shopping center.
- Core domains: zones, store units, tenants, shops, contracts, payments, products, documents, income/expenses, notifications, and activity log.
- Audience: mall owner/management via a simple single-owner login (hardcoded user, not account-based).

## Brand personality & voice

- UI and domain language are in **Spanish** (controllers, labels, table names use Spanish terms: zonas, locales, inquilinos, tiendas, contratos, pagos, productos, documentos, movimientos, notificaciones, bitácora).

## Visual design & UX direction

- Framework: **Next.js**.
- Pages exist for main sections (e.g. Zonas, Inquilinos) but currently display placeholder content; not yet wired to the database.

## Decisions, constraints & rationale

- **Database**: Supabase (PostgreSQL).
- **11 tables** created from scratch matching app domain, with foreign-key relationships (payment→contract, contract→tenant+unit, etc.) and cascade protection so protected data can't be orphaned on delete.
- **Single-tenant schema**: one shared database for this mall, no per-user data partitioning — rationale: app uses a hardcoded owner login with no per-person accounts.
- **Row-level security** enabled on all tables with access rules; verified against live database.
- Supabase client and typed definitions for all tables added to the project; Supabase env vars present; build passes.

## Open questions & assumptions

- Assumed single mall; multi-mall support not addressed.
- Pages still need to be connected to read/write the database tables (next step).
- Multi-user accounts noted as a straightforward future change if needed; current schema would require adjustment for per-user data separation.