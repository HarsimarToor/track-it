# Phase 0: Setup

What you get: the TRACK IT repository, a landing page you can open on your phone (and add to your home screen), automatic checks on GitHub, and a live site on Netlify.

## What's a monorepo?

One Git repository holding several projects that share code:

```
apps/web          → the website + API      ─┐
apps/mobile       → the phone app (later)  ─┼─ both import "@track-it/shared"
packages/shared   → rules, units, schemas  ─┘
```

`pnpm-workspace.yaml` tells pnpm which folders are projects. In `apps/web/package.json`, `"@track-it/shared": "workspace:*"` means "use the copy in this repository, not one from the internet". So a rule like "how to convert kg to lb" is written once, and both apps get the same answer.

You already see it working: the landing page's water ring uses `formatWater()` from `packages/shared/src/logic/units.ts`, and the price comes from `APP` in `constants/app.ts`.

## Files

| File | What it does |
| --- | --- |
| `package.json` (root) | Scripts that run across every project: `pnpm lint` runs lint in each one that has it |
| `pnpm-workspace.yaml` | The list of projects |
| `packages/shared/src/constants/app.ts` | Name, price (₱500), membership length (30 days), grace days (3) |
| `packages/shared/src/logic/units.ts` | kg ↔ lb, rounding without float noise, formatting weight and water |
| `packages/shared/tests/units.test.ts` | 4 tests, run by `pnpm test` |
| `apps/web/next.config.ts` | Security headers on every page · compiles the shared package |
| `apps/web/netlify.toml` | Netlify: build command and output folder |
| `apps/web/src/app/page.tsx` | Landing page |
| `apps/web/src/components/ring.tsx` | Progress ring (reused on the Today screen in Phase 2) |
| `apps/web/src/app/manifest.ts` | PWA: name, colours, icon for "Add to Home Screen" |
| `.github/workflows/ci.yml` | Lint, type-check, test on every push |
| `docs/ROADMAP.md` | Phases 0–6 |

## Security headers (next.config.ts)

| Header | Stops |
| --- | --- |
| `X-Frame-Options: DENY` | Another site loading TRACK IT invisibly in a frame to trick clicks |
| `X-Content-Type-Options: nosniff` | The browser running a file as a script because it "looks like" one |
| `Referrer-Policy` | Other sites seeing which page a member came from |
| `Permissions-Policy` | Any use of microphone or location; camera only for our own label scanner |
