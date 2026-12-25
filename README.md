# Mecha platform (working name)

- `apps/public`: public website and client dashboard (port 3000, `/id`, `/en`)
- `apps/admin`: admin dashboard (port 3001, **no auth yet, do not deploy**)
- `packages/db`: Supabase clients (browser, server, admin, proxy)
- `packages/i18n`: ID/EN messages
- `packages/ui`: shared theme tokens
- `packages/config`: TypeScript and ESLint
- `supabase/`: migrations

## Setup
Node 22.13 or later in the 22.x line, with pnpm from `packageManager` (via Corepack).

On Vercel, set `ENABLE_EXPERIMENTAL_COREPACK=1` in each project's environment variables so the pinned pnpm version is used.

    corepack enable
    pnpm install
    cp apps/public/.env.example apps/public/.env.local
    cp apps/admin/.env.example apps/admin/.env.local
    pnpm dev

Apps start without Supabase values. `pnpm check` runs lint, typecheck, tests and build.
