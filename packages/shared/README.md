# @track-it/shared

Code used by both the website (`apps/web`) and the future Expo app (`apps/mobile`): Zod schemas, types, constants and the rules (targets, streaks, units, dates).

**Rule:** nothing here may import Next.js, React, React Native or the database. If it needs one of those, it belongs in an app.

The package is plain TypeScript with no build step: Next.js compiles it as part of the website (`transpilePackages` in `apps/web/next.config.ts`).
