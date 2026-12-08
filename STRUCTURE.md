# TRACK IT: project structure

```
track-it/
├─ apps/
│  ├─ web/                    Next.js: the website AND the backend (/api/v1)
│  │  ├─ src/app/             Pages; every folder is a URL
│  │  │  ├─ page.tsx          Landing page "/"
│  │  │  ├─ (auth)/sign-in/   Sign in
│  │  │  ├─ (app)/            Logged-in screens + tab bar: today/, settings/
│  │  │  ├─ admin/            Only you (checked in admin/layout.tsx)
│  │  │  ├─ api/auth/         Better Auth (sign in, sign out, session)
│  │  │  ├─ layout.tsx        Font, theme, <html>
│  │  │  ├─ manifest.ts       PWA: "Add to Home Screen"
│  │  │  └─ icon.svg, robots.ts, not-found.tsx
│  │  ├─ src/components/      UI pieces: ring, auth/, layout/bottom-nav
│  │  ├─ src/lib/             auth.ts (Better Auth), session.ts (requireUser, requireAdmin)
│  │  ├─ src/db/              Connection + schema/ (one file per table group)
│  │  ├─ src/server/services/ Business logic (no HTTP here)
│  │  ├─ scripts/             create-admin, secure-tables
│  │  ├─ drizzle/             Migrations (generated, committed)
│  │  ├─ next.config.ts       Security headers; compiles packages/shared
│  │  └─ netlify.toml         Netlify build settings
│  └─ mobile/                 Expo app (Phase 6)
├─ packages/
│  └─ shared/                 Plain TypeScript both apps import as "@track-it/shared"
│     ├─ src/constants/       app.ts: name, price, membership length
│     ├─ src/logic/           units.ts, membership.ts; targets, streaks, dates come later
│     └─ tests/               Vitest
├─ docs/                      DECISIONS.md, ROADMAP.md
├─ .github/workflows/ci.yml   Lint, type-check and test on every push
├─ pnpm-workspace.yaml        Tells pnpm which folders are projects
└─ .env.example               Every secret, by the phase that needs it
```

Folders are added as each phase needs them, so nothing here is an empty placeholder.

**Request flow (from Phase 1):** page or app → `app/api/v1/.../route.ts` (session + Zod) → `server/services/*.service.ts` (rules) → `db/` (Drizzle) → Supabase.
