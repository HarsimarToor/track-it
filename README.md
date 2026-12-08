# TRACK IT

A members-only, mobile-first tracker for building muscle: food (with nutrition-label scanning), water, morning weight, workouts and a daily streak, plus an admin page for the coach.

**Status:** v1 complete: food (with label scanning), water, weight, workouts, progress, streaks, share cards, memberships and a coach admin. Next: PayMongo when it reopens, then the Expo app.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm lint         # all projects
pnpm typecheck
pnpm test
pnpm build
pnpm db:generate  # after changing apps/web/src/db/schema
pnpm db:migrate   # apply it to Supabase
pnpm db:secure    # lock new tables from Supabase's public API
pnpm admin:create # one time: your admin login
pnpm db:seed      # built-in foods (safe to re-run)
```

## Layout

| Folder | What it is |
| --- | --- |
| `apps/web` | Next.js website and API (deployed to Netlify) |
| `apps/mobile` | Expo app (Phase 6) |
| `packages/shared` | Rules, schemas and constants both apps use |

More: [STRUCTURE.md](STRUCTURE.md) · [docs/DECISIONS.md](docs/DECISIONS.md) · [docs/ROADMAP.md](docs/ROADMAP.md)

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Supabase Postgres + Drizzle · Better Auth · Zod · Gemini API · Vitest · GitHub Actions · Netlify · Expo (later)
