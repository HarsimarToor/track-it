# Phase 4: Workouts, progress and coach view

The last big build of TRACK IT v1. The tab bar now has **Today · Workouts · Progress · Settings**.

## What you get

**Workouts**
- **Start today's workout** (or continue it) → **+ Add exercise**: 28 built-in exercises by muscle group, or type a new one.
- Each exercise shows **"Last time (Dec 1): 3 × 8 @ 60 kg"**, so you know what to beat.
- **+ Set** is pre-filled from your previous set: change a number, tap. Weight 0 = bodyweight.
- A **PR** badge when a set beats your best: a heavier weight, or more reps at a weight (estimated 1-rep max).
- Notes per workout; delete a set or a whole workout.

**Progress**
- Streak, best streak, days logged.
- Weight over 90 days: dots for weigh-ins, line for the 7-day average, dashed goal line (hidden for "no scale").
- Calories and protein for 14 days against your targets ("9 of 14 days within 10%").
- Strength: your 3 most-trained lifts, estimated 1-rep max per session.
- **Share to story**: a 1080×1920 image of your streak and goal progress. Opens the phone's share sheet (Instagram, Facebook, WhatsApp); downloads on a computer. Weights only if you tick "Show my weights".

**Admin (you)**
- Overview adds **Logged today**.
- Each member's page adds a **Coach view**: their targets, the last 14 days in one table (kcal, protein, water, weight, sets; green = on target), recent workouts with their notes, and your **private coach notes**.

## Setup steps (Claude guides you)

1. Commit, extract → Replace.
2. `pnpm install` → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:secure` (19 tables) → `pnpm db:seed` (adds 28 exercises; foods are skipped).
3. `pnpm dev` and try it (below).
4. Checks (35 tests), commit, push. No new keys.

## Files

| File | What it does |
| --- | --- |
| `packages/shared/src/logic/lifting.ts` | Estimated 1-rep max, personal records, "3 × 8 @ 60 kg" summaries (4 tests) |
| `packages/shared/src/constants/default-exercises.ts` | The 28 built-in exercises |
| `packages/shared/src/schemas/workout.ts` | Set, exercise, notes and coach-note checks |
| `apps/web/src/db/schema/workout.ts` | `exercises`, `workouts`, `workout_sets`, `coach_notes` |
| `apps/web/src/server/services/workout.service.ts` | Workouts, sets, "last time" and records |
| `apps/web/src/server/services/progress.service.ts` | Weight history, daily totals, lift trends, streak |
| `apps/web/src/server/services/coach.service.ts` | Coach view and notes |
| `apps/web/src/app/api/v1/exercises`, `workouts`, `progress`, `share-card` | The API (share-card is a `.tsx` route that draws a PNG) |
| `apps/web/src/app/(app)/workouts`, `progress` | The two new tabs |
| `apps/web/src/components/workouts/workout-session.tsx` | The workout screen and exercise picker |
| `apps/web/src/components/charts/*` | Line chart and target bars (plain SVG) |
| `apps/web/src/components/progress/share-button.tsx` | Share sheet / download |
| `apps/web/src/app/admin/members/[id]/page.tsx` | Coach view + notes |
