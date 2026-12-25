# Database

There was no separate PRD document; this schema follows the project brief and the Phase 0 plan.

## Run order (Supabase SQL Editor)
Use a new or empty project. Try on a throwaway project first. Each migration is one transaction and runs once.

| # | File | Needs |
|---|---|---|
| 1 | migrations/001_foundation.sql | - |
| 2 | migrations/002_tables.sql | 001 |
| 3 | migrations/003_functions_triggers.sql | 002 |
| 4 | migrations/004_rls.sql | 003 |
| 5 | migrations/005_storage.sql | 004 |
| 6 | migrations/006_quotation_fixes.sql | 001-005 |
| 7 | create your own confirmed account | dashboard settings below |
| 8 | scripts/make_admin.sql (edit email) | 7 |
| 9 | scripts/verify.sql | all PASS |

`tests/` is for a local throwaway Postgres only. **Never run it in Supabase.**

## Dashboard settings
- Authentication: email sign-in on, **Confirm email on**, anonymous sign-ins **off**.
- Authentication > MFA: TOTP enabled.
- URL configuration: Site URL and redirect URLs for both apps.
- Custom SMTP before launch.
- Data API: exposed schemas must **not** include `private`; leave automatic exposure of new tables off.
- Keys: publishable key in `.env.local`; secret key only in server env, never `NEXT_PUBLIC_`.

## Relationships
    auth.users 1-1 profiles 1-n inquiries, orders
    services   1-n portfolio_items, inquiries
    inquiries  1-0..1 orders
    orders     1-n quotations 1-n quotation_items
    orders     1-n milestones, payments, deliverables
    internal_notes -> one inquiry OR one order

## Access
| Data | Guest | Client | Admin (MFA) |
|---|---|---|---|
| Published services, portfolio | read | read | all |
| Own profile | - | read, edit 4 fields | read all |
| Inquiries | server insert | read own | all |
| Orders, milestones | - | read own, not draft | all |
| Quotations | - | read sent, accept/reject | all (locked after send) |
| Payments | - | read own, submit | all |
| Deliverables | - | released only | all |
| Notes, audit log | - | - | notes all, log read |

## Things to know
- Admin rights need MFA. The admin app has no MFA screen yet, so admin API access stays blocked until Phase 3+ builds it. SQL Editor still works.
- The secret key bypasses RLS. Server code using it must validate input, rate limit and check a CAPTCHA.
- A client with orders cannot be deleted (financial records). Anonymise instead.
- Unused proof uploads are not cleaned up automatically.
- `audit_log` keeps full row copies.
