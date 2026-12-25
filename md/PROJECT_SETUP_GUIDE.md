# Setup Guide

## Requirements
Node 22+ (`.nvmrc`), pnpm 10.34.10 (`package.json`), a Supabase project (only for database work).

## Run the apps
    corepack enable
    pnpm install
    cp apps/public/.env.example apps/public/.env.local
    cp apps/admin/.env.example apps/admin/.env.local
    pnpm dev

Public: http://localhost:3000 (`/id`, `/en`). Admin: http://localhost:3001. Both start with empty variables.
`pnpm check` runs lint, typecheck, tests and build.

## Environment variables
Set in `apps/public/.env.local` and `apps/admin/.env.local`. No values are recorded anywhere in this project.

| Name | Visibility | Used by |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser | `packages/db/src/env.ts`, `packages/db/src/proxy.ts` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser | `packages/db/src/env.ts` |
| `SUPABASE_SECRET_KEY` | **server only** | `packages/db/src/admin.ts` (nothing calls it yet) |

Set both public variables together, or neither.

## Database
Follow `supabase/README.md`. Order: `supabase/migrations/001` to `006`, create a confirmed user, edit and run `supabase/scripts/make_admin.sql`, then `supabase/scripts/verify.sql`.
Use a new or test project. Each migration runs once. **Never run `supabase/tests/` in Supabase.**

## Git and GitHub
State at audit: repository initialised, **no commits**. The index is out of date: the Phase 2 SQL files are untracked, `supabase/README.md` has unstaged changes, and a deleted `supabase/migrations/.gitkeep` is still staged. Run `git add -A` and review `git status` before the first commit.

Do **not** upload (all covered by `.gitignore`): `node_modules/`, `.next/`, `.turbo/`, `coverage/`, `next-env.d.ts`, `*.tsbuildinfo`, `.env`, `.env.*`, `.vercel/`, `supabase/.temp/`.
Do upload: `pnpm-lock.yaml`, both `.env.example` files.
`.gitignore` does not protect files when you copy or zip the folder by hand; exclude those paths yourself.

## What could stop it running
| Problem | Effect | Fix |
|---|---|---|
| Node below 22 | Install or runtime failure | Use Node 22 |
| `corepack` unavailable or offline | pnpm not found | Install pnpm 10 directly |
| URL set, publishable key missing | Errors on requests through the proxy | Set both |
| Ports 3000/3001 taken | Dev server cannot start | Free them or change the app scripts |
| pnpm warns about ignored build scripts (`@parcel/watcher`, `@swc/core`) | Builds passed despite it | Approve only if a build fails |
| `packages/db/src/types.ts` still empty | Table queries will not type-check | Generate types after running SQL |
| `next` is only a devDependency of `packages/db` although `server.ts` and `proxy.ts` import it | Works in this workspace; fragile | Declare it as a peer dependency later |
| Turbo cache may ignore changes in git-ignored `.env.local` (not tested) | Old public values in a cached build | `pnpm build --force` |
| `SUPABASE_SECRET_KEY` absent from `turbo.json` | A key set only in the shell or CI may not reach Turbo tasks | Add to `passThroughEnv` when used |
