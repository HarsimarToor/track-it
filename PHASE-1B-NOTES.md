# Phase 1B: Invites and memberships

What you get: invite links you send on Messenger, memberships that run out (with a grace period), manual payments that add 30 days, free access, revoking, and password-reset links. TRACK IT is now a real members-only app.

## Setup steps (Claude guides you one at a time)

1. Commit 1A, extract, delete `apps/web/src/server/services/account.service.ts`.
2. `pnpm install` → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:secure`.
3. `pnpm dev`: invite a test member, join in a private window, try payments, free, revoke, reset.
4. Checks, commit, push (no new Netlify variables).

## A member's life

```
Admin → + Invite (email, Paid ₱500 GCash / Free / Free until…) → link
   │  you send the link on Messenger
   ▼
/join/<token>  name + password + "Simar can see my logs" ─▶ POST /api/v1/invites/accept
   │  account + membership (paid: 30 days from today) + payment saved
   ▼
/today …… 5 days before the end: banner "ends in N days"
   │  end date passes
   ▼
grace (3 days): full access + banner ── then ──▶ /renew (data kept)
   │  they GCash you → Admin → member → Save payment (+30 days from end date or today)
   ▼
active again
```

## Security

| What | How |
| --- | --- |
| Nobody joins without an invite | Sign-up hook allows an email only while its invite is being accepted (2-minute window set by our own server) |
| Links can't be guessed | 256 random bits per token |
| A leaked database doesn't leak links | Only SHA-256 hashes of tokens are stored |
| Links can't be reused | Single use; new invite/reset for the same person kills the old link; invites 7 days, resets 24 hours |
| Revoking is instant | Every member screen and API call checks the membership; nothing is cached |
| Reset signs out everywhere | All of that member's sessions are deleted |
| Same rules in browser and server | Join form uses `acceptInviteSchema` from `packages/shared` in both places |

## Files

| File | What it does |
| --- | --- |
| `apps/web/src/db/schema/membership.ts` | `invites`, `memberships`, `payments`, `password_resets` |
| `apps/web/src/lib/tokens.ts` | `newToken()`, `hashToken()`, `appUrl()` |
| `apps/web/src/lib/session.ts` | adds `getAccess()` and `requireMember()` |
| `apps/web/src/lib/auth.ts` | sign-up hook now also allows invites being accepted |
| `apps/web/src/server/services/invite.service.ts` | create, find, cancel, accept |
| `apps/web/src/server/services/membership.service.ts` | status, members list, payments, free, revoke, overview numbers |
| `apps/web/src/server/services/password-reset.service.ts` | make link, check it, save the new password |
| `apps/web/src/app/api/v1/*` | `GET me`, `POST invites/accept`, `POST password-reset` |
| `apps/web/src/app/(auth)/join`, `reset` | The two link pages and their forms |
| `apps/web/src/app/renew/page.tsx` | Ended or revoked |
| `apps/web/src/app/admin/*` | Members overview, invite, member page, `actions.ts` |
| `apps/web/src/components/admin/*` | Copy/Share link, status badge, submit button, notices |
| `packages/shared/src/schemas/auth.ts` | Join and reset form rules |
