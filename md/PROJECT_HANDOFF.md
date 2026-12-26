# Project Handoff

Read this first, then `PROJECT_TECHNICAL_OVERVIEW.md`, `PROJECT_SETUP_GUIDE.md`, `PROJECT_FILE_INVENTORY.md`. Inspect the code before changing it.

## Current business decision (Phase 4)
All inquiries, quotations, payments and progress are handled by hand over Discord and TikTok.
No online ordering, payments, client dashboard or tracker is to be built; this overrides the older brief below.
- Channels live in `apps/public/src/config/site.ts`. Discord has no URL yet, so visitors copy the username
- The inquiry form (`components/inquiry-form.tsx`, `lib/inquiry.ts`) is kept but no longer shown
- The database work is applied to `MechaLab-SG` and is currently unused by the public site

## Portfolio content
Projects and their ID/EN text live in `apps/public/src/content/projects.ts` (guide: `md/ADD_A_PROJECT.md`).
All three entries are still labelled samples; they hide once a real one exists. `category: "map"` cards open a choice dialog.

## Purpose and requirements
A personal Roblox development service website for Indonesian and international clients.
- Public website and client dashboard; separate admin dashboard; shared Supabase backend
- Portfolio and services; bilingual ID/EN
- Hybrid interactive 3D hero inspired by Lusion.co
- Guest and registered-client inquiries
- Manual orders, quotations and payment management
- Project tracking with percentage and milestones
- Admin CMS and management
- Design: minimalist, immersive, premium, distinctive; no generic AI look

There is **no separate PRD file**. The list above is the original brief. A later request mentioned an "approved PRD" that was never supplied.

## Architecture
See the diagram in `PROJECT_TECHNICAL_OVERVIEW.md`. Phase 0 proposed `apps/web`; the owner then asked for `apps/public`, which is what exists.

## Technology stack
In use: Next.js 16, React 19.3, TypeScript 5.9, Tailwind CSS 4, next-intl, Supabase (`@supabase/ssr`, `supabase-js`), pnpm, Turborepo, ESLint 9, Vitest.
Planned, not installed: Three.js / React Three Fiber, Motion (Framer Motion).

## Completed
- **Phase 0:** plan and architecture
- **Phase 1:** monorepo, two app shells, shared packages, Supabase client structure, env templates, scripts, `README.md`
- **Phase 2 (SQL only):** `supabase/` migrations, RLS, storage policies, admin and verify scripts, local tests

## Current state
Waiting on the owner to run the SQL in the Supabase SQL Editor and report the `verify.sql` result. Real-project status is **unknown**.

## Remaining tasks
1. Run and verify the SQL; generate `packages/db/src/types.ts`
2. Product and design spec (sitemap, flows, art direction); not yet written
3. Design system in `packages/ui`
4. Auth, including admin TOTP MFA screens and server-side admin checks
5. Public site, portfolio, services, inquiry form (server insert with CAPTCHA and rate limit)
6. 3D hero with static and reduced-motion fallback
7. Admin CMS, orders, quotations, payments, uploads
8. Client dashboard and tracking
9. CI, security audit, deployment, custom SMTP

## Next phase
**Phase 3, only after the owner approves.** Its scope has not been defined. Suggested: auth foundation (client sign-in, admin MFA, server-side guards), since every dashboard depends on it. The Phase 0 roadmap numbered phases differently (design spec, foundation, Supabase, public site, 3D hero, admin, client dashboard, launch).

## Known issues and limitations
- `apps/admin` has **no authentication**. Do not deploy it publicly
- Admin database access requires `aal2`; no MFA screen exists, so admin API calls are blocked until built
- SQL never tested on real Supabase
- Fixed after the audit in `supabase/migrations/006_quotation_fixes.sql`: sending a quotation marks a draft order `quoted`; closed orders cannot be accepted or rejected
- Claiming a guest inquiry does not set `client_id` on an order already made from it
- Quotations do not expire automatically
- `profiles` has no email column; listing client emails needs server-side Auth admin access
- A client with orders cannot be deleted; unused proof uploads are not cleaned up
- ESLint runs on the two apps only
- `README.md` predates the SQL work
- No commits yet

## Decisions and constraints
- Work one phase at a time; get approval before the next
- Database changes are delivered as SQL; the owner runs them. **Do not connect to or modify the Supabase project**
- Never expose the secret/service key; never commit `.env` files
- Inspect before changing; do not delete or overwrite unrelated files
- Default locale `id` (proposed; owner has not explicitly confirmed)
- Money is a whole number: IDR in rupiah, USD in cents
- Progress is computed from milestone weights
- Sent quotations are locked; changes need a new version
- Payments are manual: client uploads proof, admin verifies
- Guest inquiries are inserted by the server only
- Hosting: not chosen. As checked on 2026-12-25, Vercel Hobby is for non-commercial use, and Supabase Free projects can pause when inactive; re-check current terms
- Phases 0-2 used Claude skills (Supabase, verification, design selection). Those are not part of this repository and may not exist elsewhere
