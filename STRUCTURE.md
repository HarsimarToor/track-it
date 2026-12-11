# TRACK IT: project structure

```
track-it/
├─ apps/
│  ├─ web/                    Next.js: the website AND the backend (/api/v1)
│  │  ├─ src/app/             Pages; every folder is a URL
│  │  │  ├─ page.tsx          Landing page "/"
│  │  │  ├─ (auth)/           sign-in/, join/[token]/ (invite), reset/[token]/
│  │  │  ├─ (app)/            Member screens + tab bar: today/, workouts/, progress/, settings/, onboarding/
│  │  │  ├─ renew/            Shown when a membership has ended or was revoked (renew, or delete account)
│  │  │  ├─ privacy/          Public privacy and terms page
│  │  │  ├─ admin/            Only you: members, invite, members/[id], actions.ts
│  │  │  ├─ api/auth/         Better Auth (sign in, sign out, session)
│  │  │  ├─ api/v1/           me, profile, days/[date], water-logs, weigh-ins, foods, food-logs, scan,
│  │  │  │                    exercises, workouts (+ sets), progress, share-card,
│  │  │  │                    invites/accept, password-reset
│  │  │  ├─ layout.tsx        Font, theme, <html>
│  │  │  ├─ manifest.ts       PWA: "Add to Home Screen"
│  │  │  └─ icon.svg, robots.ts, not-found.tsx
│  │  ├─ src/components/      UI pieces: ring, auth/, layout/, admin/
│  │  ├─ src/lib/             auth, session (requireUser/Member/Admin), tokens, dates, api
│  │  ├─ src/db/              Connection + schema/ (one file per table group)
│  │  ├─ src/server/services/ membership, invite, password-reset, tracking, food, scan, activity,
│  │  │                       workout, progress, coach (notes, targets), account (delete)
│  │  ├─ scripts/             create-admin, secure-tables, seed-foods
│  │  ├─ drizzle/             Migrations (generated, committed)
│  │  ├─ next.config.ts       Security headers; compiles packages/shared
│  │  └─ netlify.toml         Netlify build settings
│  └─ mobile/                 Expo app (Phase 6)
├─ packages/
│  └─ shared/                 Plain TypeScript both apps import as "@track-it/shared"
│     ├─ src/constants/       app.ts: name, price, membership length
│     ├─ src/logic/           units, membership, dates, targets, streak, weight, nutrition, lifting
│     ├─ src/schemas/         auth.ts (join, reset), logs.ts (onboarding, water, weigh-in)
│     └─ tests/               Vitest
├─ docs/                      DECISIONS.md, ROADMAP.md
├─ .github/workflows/ci.yml   Lint, type-check and test on every push
├─ pnpm-workspace.yaml        Tells pnpm which folders are projects
└─ .env.example               Every secret, by the phase that needs it
```

Folders are added as each phase needs them, so nothing here is an empty placeholder.

**Request flow (from Phase 1):** page or app → `app/api/v1/.../route.ts` (session + Zod) → `server/services/*.service.ts` (rules) → `db/` (Drizzle) → Supabase.
