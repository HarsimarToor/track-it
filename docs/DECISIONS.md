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
| 2026-12-08 | Invite and reset tokens: 256-bit random, only the SHA-256 hash stored; invites last 7 days, resets 24 hours, both single-use | A leaked table can't be turned into working links; long enough to send on Messenger |
| 2026-12-08 | Accepting an invite marks it "accepting" for 2 minutes; the sign-up hook only allows that email in that window | Better Auth's public sign-up URL can't be used to sneak in, even with an invited email |
| 2026-12-08 | Member-facing writes go through /api/v1 (accept invite, reset password); admin uses Server Actions | The phone app needs the API; the admin is web-only |
| 2026-12-08 | Membership checked on every member screen (layout) and API call; revoking works on the next request | No stale access, no cache to clear |
| 2026-12-08 | Payments recorded by hand (amount, GCash/Maya/cash, reference) and add 30 days | Real revenue numbers now; PayMongo rows slot into the same table later |
| 2026-12-08 | Targets: Mifflin–St Jeor × activity from training days; +300 kcal to gain, −400 to lose; protein 2 g/kg (2.2 when losing); water 35 ml/kg | Standard, explainable formulas; shown with the "why" in onboarding |
| 2026-12-08 | Targets are calculated on the server from the stats (the browser's preview uses the same shared function) | The saved numbers can't be tampered with, and preview always matches |
| 2026-12-08 | Streaks computed from a daily_activity table (one row per member per active day), not stored as a counter | Can't drift out of sync; editing past days just works |
| 2026-12-08 | Logs belong to the member's local date (timezone saved at onboarding); logging allowed up to 7 days back | 11 pm in Manila is still today; forgot-to-log fixes without rewriting history |
| 2026-12-08 | Weights stored as numeric, converted with Number() in services | Exact decimals (73.3 stays 73.3) |
| 2026-12-08 | Members choose how often to weigh in (every morning / weekly / no scale); the app only asks that often | Not everyone owns a scale; daily nagging would feel like failing |
| 2026-12-08 | Scan limits (20/day, 5/minute) counted in our own database instead of Upstash | One less account and secret; the numbers are tiny |
| 2026-12-08 | Gemini called with plain fetch and a responseSchema; the answer is re-checked with Zod; photos are never stored | Key stays on the server; nonsense can't reach the log; privacy |
| 2026-12-08 | Food logs copy name, amount, kcal and protein at log time | Editing or deleting a food never changes past days |
| 2026-12-08 | A scanned label is saved to My foods before logging | Next time it's two taps, no second scan |
| 2026-12-08 | 30 built-in foods (Filipino staples included) seeded by `pnpm db:seed` | New members can log on day one without typing numbers |
| 2026-12-08 | Personal records by heaviest weight OR better estimated 1-rep max (Epley) | "More reps at the same weight" counts as progress too |
| 2026-12-08 | Charts are hand-drawn SVG in server components, no chart library | Nothing extra to download on phones; easy to restyle |
| 2026-12-08 | Share card drawn on the server with next/og; private by default, weights only when the member ticks it | Story-sized image without a design tool; no accidental oversharing |
| 2026-12-08 | Coach view shows the last 14 days in one table, with private coach notes | Everything needed for a check-in call on one screen |
| 2026-12-08 | Instant feedback: loading skeletons (loading.tsx) and the tapped tab lights up at once | A tap must always visibly register, even on slow mobile data |
| 2026-12-08 | Session cookie cache (5 min) + per-request caching of the profile | Fewer database round trips per screen; membership still checked live |
| 2026-12-08 | Netlify Functions region must match the database (moved the database to US East, Ohio, since Free locks the region) | Every query crossing the Pacific added ~0.2 s; a screen makes several |
| 2026-12-11 | Past days through `/today?date=`, up to 7 days back | Same screen logs everything; older days refused so history can't be rewritten |
| 2026-12-11 | Coach-set targets carry a `targets_by_coach` flag | Updating stats would otherwise overwrite the coach's numbers; "Use the formula again" clears it |
| 2026-12-11 | Delete account = delete the user row, database cascades the rest | One delete removes everything; the admin can't be deleted from the app |
| 2026-12-11 | Delete also offered on the renew screen | Right to erasure (Data Privacy Act) doesn't depend on paying |
| 2026-12-11 | One plain-words `/privacy` page for privacy and terms | Linked from the landing footer, the join checkbox and Settings |
