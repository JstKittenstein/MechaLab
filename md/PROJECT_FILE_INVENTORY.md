# Project File Inventory

Audit date: 2026-12-25. Project root: the folder holding this file (`/home/claude/mecha` at audit time). The project name "Mecha platform" is a working name.

**Scope:** every authored file and folder is listed below (71 files, 23 folders, including these four documents). Contents of generated or internal folders are **not** listed one by one; they are counted in the second table.

| Path | Type | Purpose / role |
|---|---|---|
| `.editorconfig` | Config | Editor defaults: UTF-8, LF, 2-space indent, final newline |
| `.gitignore` | Config | Git exclusion rules |
| `.nvmrc` | Config | Node major version: 22 |
| `PROJECT_FILE_INVENTORY.md` | Docs (this audit) | File list |
| `PROJECT_HANDOFF.md` | Docs (this audit) | Start here: context for the next assistant |
| `PROJECT_SETUP_GUIDE.md` | Docs (this audit) | Setup, env, Git, troubleshooting |
| `PROJECT_TECHNICAL_OVERVIEW.md` | Docs (this audit) | Architecture, dependencies, status |
| `README.md` | Docs | Short repo overview and setup. Does not yet describe the Phase 2 SQL (only says "migrations") |
| `apps/` | Folder | Deployable applications |
| `apps/admin/` | App | Admin dashboard shell, port 3001, no authentication |
| `apps/admin/.env.example` | Env template | Variable names, empty values |
| `apps/admin/eslint.config.mjs` | Config | Re-exports shared ESLint config |
| `apps/admin/next-env.d.ts` | Generated | Next.js types (git-ignored) |
| `apps/admin/next.config.ts` | Config | Transpiles @repo/db; sends noindex and X-Frame-Options: DENY |
| `apps/admin/package.json` | Manifest | @repo/admin |
| `apps/admin/postcss.config.mjs` | Config | Tailwind 4 PostCSS plugin |
| `apps/admin/src/` | Folder | Source |
| `apps/admin/src/app/` | Folder | Next.js App Router |
| `apps/admin/src/app/globals.css` | CSS | Imports Tailwind and shared theme |
| `apps/admin/src/app/layout.tsx` | Entry point | Root layout, English only, noindex metadata |
| `apps/admin/src/app/page.tsx` | Entry point (placeholder) | Route /: heading and warning text |
| `apps/admin/src/proxy.ts` | Entry point | Next.js proxy: session refresh only, no access check |
| `apps/admin/tsconfig.json` | Config | TypeScript, @/* alias |
| `apps/admin/tsconfig.tsbuildinfo` | Generated | TypeScript incremental cache (git-ignored) |
| `apps/public/` | App | Public site and future client dashboard, port 3000 |
| `apps/public/.env.example` | Env template | Variable names, empty values |
| `apps/public/eslint.config.mjs` | Config | Re-exports shared ESLint config |
| `apps/public/next-env.d.ts` | Generated | Next.js types (git-ignored) |
| `apps/public/next.config.ts` | Config | next-intl plugin; transpiles @repo/db and @repo/i18n |
| `apps/public/package.json` | Manifest | @repo/public |
| `apps/public/postcss.config.mjs` | Config | Tailwind 4 PostCSS plugin |
| `apps/public/src/` | Folder | Source |
| `apps/public/src/app/` | Folder | Next.js App Router |
| `apps/public/src/app/[locale]/` | Folder | Locale segment (/id, /en) |
| `apps/public/src/app/[locale]/globals.css` | CSS | Imports Tailwind and shared theme |
| `apps/public/src/app/[locale]/layout.tsx` | Entry point | Root layout; validates locale; provides messages |
| `apps/public/src/app/[locale]/page.tsx` | Entry point (placeholder) | Home page: translated title and status line |
| `apps/public/src/i18n/` | Folder | next-intl wiring |
| `apps/public/src/i18n/request.ts` | Source | Loads messages per request |
| `apps/public/src/i18n/routing.ts` | Source | Locales and default locale |
| `apps/public/src/proxy.ts` | Entry point | Locale routing plus session refresh |
| `apps/public/tsconfig.json` | Config | TypeScript, @/* alias |
| `apps/public/tsconfig.tsbuildinfo` | Generated | TypeScript incremental cache (git-ignored) |
| `docs/` | Empty folder | Nothing in it; Git will not track it |
| `package.json` | Config | Root manifest: pnpm version, Node engine, Turbo scripts |
| `packages/` | Folder | Shared packages |
| `packages/config/` | Package | Shared TypeScript and ESLint settings |
| `packages/config/eslint.mjs` | Config | Next core-web-vitals + TypeScript rules |
| `packages/config/package.json` | Manifest | @repo/config |
| `packages/config/tsconfig.json` | Config | Base compiler options |
| `packages/db/` | Package | Supabase access layer |
| `packages/db/package.json` | Manifest | @repo/db; exports ./browser ./server ./admin ./proxy ./env |
| `packages/db/src/` | Folder | Source |
| `packages/db/src/admin.ts` | Source | Secret-key client (bypasses RLS), server only. Not used by any app yet |
| `packages/db/src/browser.ts` | Source | Browser client. Not used by any app yet |
| `packages/db/src/env.test.ts` | Test | 2 tests for publicEnv |
| `packages/db/src/env.ts` | Source | Reads and validates public env variables |
| `packages/db/src/proxy.ts` | Source | refreshSession(); skips when the URL is unset |
| `packages/db/src/server.ts` | Source | Cookie-based server client. Not used by any app yet |
| `packages/db/src/types.ts` | Placeholder | Empty Database type; must be generated from the real schema |
| `packages/db/tsconfig.json` | Config | Type check for src |
| `packages/db/tsconfig.tsbuildinfo` | Generated | TypeScript cache |
| `packages/i18n/` | Package | ID/EN messages |
| `packages/i18n/package.json` | Manifest | @repo/i18n |
| `packages/i18n/src/` | Folder | Source |
| `packages/i18n/src/index.ts` | Source | locales, defaultLocale (id), messages |
| `packages/i18n/src/messages/` | Folder | Message files |
| `packages/i18n/src/messages.test.ts` | Test | ID and EN keys match |
| `packages/i18n/src/messages/en.json` | Data | English strings (home only) |
| `packages/i18n/src/messages/id.json` | Data | Indonesian strings (home only) |
| `packages/i18n/tsconfig.json` | Config | Type check for src |
| `packages/i18n/tsconfig.tsbuildinfo` | Generated | TypeScript cache |
| `packages/ui/` | Package (placeholder) | Shared design system; no components |
| `packages/ui/package.json` | Manifest | @repo/ui |
| `packages/ui/src/` | Folder | Source |
| `packages/ui/src/theme.css` | Placeholder | Empty @theme block |
| `pnpm-lock.yaml` | Lockfile (generated, commit it) | Exact dependency versions |
| `pnpm-workspace.yaml` | Config | Workspace globs, 14-day release age, allowed build scripts |
| `supabase/` | Folder | Database as SQL, run by hand |
| `supabase/README.md` | Docs | Run order, dashboard settings, access matrix, caveats |
| `supabase/migrations/` | Folder | Ordered SQL migrations |
| `supabase/migrations/001_foundation.sql` | SQL | private schema, default privilege revokes, 6 enums, updated_at function |
| `supabase/migrations/002_tables.sql` | SQL | 12 public tables plus private.admins, constraints, indexes |
| `supabase/migrations/003_functions_triggers.sql` | SQL | Permission helpers, triggers, audit, 3 client RPCs |
| `supabase/migrations/004_rls.sql` | SQL | Grants, RLS enablement and policies |
| `supabase/migrations/005_storage.sql` | SQL | 2 private buckets and storage.objects policies |
| `supabase/migrations/006_quotation_fixes.sql` | SQL | Quotation and order status fixes (added after the audit) |
| `supabase/scripts/` | Folder | Manual scripts |
| `supabase/scripts/make_admin.sql` | SQL | Promote a confirmed user to admin (edit email first) |
| `supabase/scripts/verify.sql` | SQL (read only) | PASS/FAIL setup checks |
| `supabase/tests/` | Folder | LOCAL ONLY test SQL. Never run in Supabase |
| `supabase/tests/local_stubs.sql` | SQL (local only) | Fake roles, auth and storage schemas |
| `supabase/tests/rls_local.sql` | SQL (local only) | RLS and trigger behaviour tests |
| `turbo.json` | Config | Task graph and build cache |

## Generated and internal folders (contents not listed)

| Path | Files | What it is |
|---|---|---|
| `.git/` | 65 | Git repository data |
| `.turbo/` | 30 | Turbo cache and logs |
| `apps/admin/.next/` | 190 | Next.js build output |
| `apps/admin/.turbo/` | 3 | Turbo cache and logs |
| `apps/admin/node_modules/` | 6 | Installed dependencies |
| `apps/public/.next/` | 217 | Next.js build output |
| `apps/public/.turbo/` | 3 | Turbo cache and logs |
| `apps/public/node_modules/` | 5 | Installed dependencies |
| `node_modules/` | 23887 | Installed dependencies |
| `packages/config/node_modules/` | 5 | Installed dependencies |
| `packages/db/.turbo/` | 2 | Turbo cache and logs |
| `packages/db/node_modules/` | 8 | Installed dependencies |
| `packages/i18n/.turbo/` | 2 | Turbo cache and logs |
| `packages/i18n/node_modules/` | 7 | Installed dependencies |
| `packages/ui/node_modules/` | 2 | Installed dependencies |

`pnpm` also uses links inside `node_modules`, so these counts are approximate. No `.env` or `.env.local` file existed in the project at audit time.
