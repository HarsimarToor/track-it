# Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-05 | Name: TRACK IT | Works for any goal, not just one person's |
| 2026-12-05 | Website first, mobile-first design; Expo app later | Most use will be on phones; ship fast, then go native |
| 2026-12-05 | Backend = Next.js API routes (/api/v1), not NestJS | One project, one deploy, free tier; the Expo app reuses the same API |
| 2026-12-05 | Database: Supabase Postgres via Drizzle (Data API off) | Free, good dashboard; only our server touches it |
| 2026-12-05 | Auth: Better Auth, email + password, database sessions | Secure defaults; works for web cookies and Expo tokens |
| 2026-12-05 | Monorepo: apps/web, apps/mobile, packages/shared | Expo app reuses schemas, rules and units |
| 2026-12-05 | v1 adds water goal, daily streaks, share-to-story cards | Requested features |
| 2026-12-08 | Hosted on Netlify from day one | TRACK IT is paid (₱500/month); Netlify's free plan allows commercial use, Vercel Hobby doesn't |
| 2026-12-08 | No email until there's a domain: the admin page creates invite and password-reset links to send on Messenger | Resend can only email the account owner without a verified domain |
| 2026-12-08 | Until PayMongo reopens, payments are GCash to the coach and recorded in the admin (extend membership) | Same approach as the booking site; PayMongo plugs in later without changing memberships |
| 2026-12-08 | No empty placeholder files; folders appear when a phase needs them | Empty route files broke builds on the booking site |
| 2026-12-08 | packages/shared has no build step (Next.js transpiles it) | Simpler: change shared code, the app sees it instantly |
| 2026-12-08 | Admin = the account whose email is ADMIN_EMAIL (no role column anyone could edit) | Same proven approach as the booking site; you can also use the tracker yourself |
| 2026-12-08 | Every new account is refused by a database hook unless it's the admin (1A) or has a valid invite (1B) | Invite-only, enforced on the server, not just hidden in the UI |
| 2026-12-08 | Membership rules (active / grace / expired / cancelled, extending) live in packages/shared with tests | The website, API and phone app must agree on who has access |
| 2026-12-08 | `pnpm db:secure` turns on Row Level Security for every table, after each migration | Supabase's public API can never read members' data |
