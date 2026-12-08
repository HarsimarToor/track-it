# Phase 1A: Login

What you get: a database for TRACK IT, your admin login, a sign-in page, the logged-in app shell (Today and Settings tabs) and an admin page listing every account.

Phase 1 is split in two so each part is small enough to test properly. **1B** adds invite links and memberships.

## Setup steps (Claude guides you one at a time)

1. Create a **new** Supabase project for TRACK IT (not the Fit with Simar one).
2. Copy `.env.example` to `apps/web/.env.local` and fill the Phase 1 values.
3. `pnpm install` → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:secure`.
4. `pnpm admin:create` → `pnpm dev` → sign in at `/sign-in`.
5. Checks, commit, push; add the 4 variables in Netlify.

## How sign-up is blocked

Better Auth has a public sign-up URL (`/api/auth/sign-up/email`). Anyone could call it directly, so hiding a button isn't enough. Instead a **database hook** runs before any account is created:

```
new account? ──▶ databaseHooks.user.create.before (src/lib/auth.ts)
                   ├─ email is ADMIN_EMAIL and no account yet  → allowed (you, once)
                   ├─ (Phase 1B) valid invite link              → allowed
                   └─ anything else → 403 "TRACK IT is for members"
```

## Who sees what

| Page | Check | Not allowed → |
| --- | --- | --- |
| `/`, `/sign-in` | none | |
| `/today`, `/settings` | `requireUser()` in `(app)/layout.tsx` | `/sign-in` |
| `/admin` | `requireAdmin()` in `admin/layout.tsx`: signed in **and** email = ADMIN_EMAIL | `/today` |

You're a member too: sign in and you land on Today, like everyone else. Settings shows you an **Admin** link that nobody else sees.

## Membership rules (written now, used in 1B)

`packages/shared/src/logic/membership.ts`, with 8 tests:

| Situation | Status | Can use the app? |
| --- | --- | --- |
| Before the end date, or free with no end date | active | yes |
| Up to 3 days after the end date | grace | yes, with a renew banner |
| Later | expired | no, renew screen; data kept |
| You revoked it | cancelled | no |

Paying adds 30 days to whichever is later, today or the current end date, so paying early never loses days.

## Files

| File | What it does |
| --- | --- |
| `apps/web/src/db/schema/auth.ts` | Better Auth's tables: user, session, account (password hash), verification |
| `apps/web/src/lib/auth.ts` | Better Auth setup, the "only invited" hook, `isAdminEmail()` |
| `apps/web/src/lib/session.ts` | `getCurrentUser()`, `requireUser()`, `requireAdmin()` |
| `apps/web/src/app/(auth)/sign-in/` | Sign-in page and form (same error for wrong email or password) |
| `apps/web/src/app/(app)/layout.tsx` | Session check + bottom tab bar |
| `apps/web/src/app/admin/` | Admin layout (the check) and the accounts list |
| `apps/web/scripts/create-admin.ts` | `pnpm admin:create` |
| `apps/web/scripts/secure-tables.ts` | `pnpm db:secure`: Row Level Security on every table |
| `packages/shared/src/logic/membership.ts` | The membership rules above |
