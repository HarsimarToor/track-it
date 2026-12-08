# TRACK IT: project structure

```
track-it/
├─ apps/
│  ├─ web/                    Next.js: the website AND the backend (/api/v1)
│  │  ├─ src/app/             Pages; every folder is a URL
│  │  │  ├─ page.tsx          Landing page "/"
│  │  │  ├─ layout.tsx        Font, theme, <html>
│  │  │  ├─ manifest.ts       PWA: "Add to Home Screen"
│  │  │  └─ icon.svg, robots.ts, not-found.tsx
│  │  ├─ src/components/      UI pieces (ring.tsx: the progress ring)
│  │  ├─ next.config.ts       Security headers; compiles packages/shared
│  │  └─ netlify.toml         Netlify build settings
│  └─ mobile/                 Expo app (Phase 6)
├─ packages/
│  └─ shared/                 Plain TypeScript both apps import as "@track-it/shared"
│     ├─ src/constants/       app.ts: name, price, membership length
│     ├─ src/logic/           units.ts (kg ↔ lb, ml); targets, streaks, dates come later
│     └─ tests/               Vitest
├─ docs/                      DECISIONS.md, ROADMAP.md
├─ .github/workflows/ci.yml   Lint, type-check and test on every push
├─ pnpm-workspace.yaml        Tells pnpm which folders are projects
└─ .env.example               Every secret, by the phase that needs it
```

Folders are added as each phase needs them, so nothing here is an empty placeholder.

**Request flow (from Phase 1):** page or app → `app/api/v1/.../route.ts` (session + Zod) → `server/services/*.service.ts` (rules) → `db/` (Drizzle) → Supabase.
