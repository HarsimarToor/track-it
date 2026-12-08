# Phase 2: Onboarding and Today

What you get: a 3-step onboarding that works out each member's calories, protein and water (and explains why), and the real **Today** screen: streak, target rings, one-tap water, and the morning weigh-in with a 7-day average and weekly advice.

## Setup steps (Claude guides you one at a time)

1. Commit, extract → Replace.
2. `pnpm install` → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:secure` (12 tables).
3. `pnpm dev`: update your stats once (Settings), log water and weight, try undo, try each weigh-in choice.
4. Checks (27 tests), commit, push.

## The numbers (packages/shared/src/logic/targets.ts)

```
resting burn   = 10 × kg + 6.25 × cm − 5 × age + 5 (male) or −161 (female)     Mifflin–St Jeor
maintenance    = resting × activity   (0 days 1.2 · 1–2 1.375 · 3–4 1.55 · 5–6 1.725 · 7 1.9)
calories       = maintenance + 300 (gain) / −400 (lose) / 0 (maintain), to the nearest 50
protein        = 2 g per kg (2.2 when losing), to the nearest 5
water          = 35 ml per kg, to the nearest 100
```

Example: 21-year-old man, 178 cm, 74 kg, goal 85 kg, training 4 days → **3,000 kcal · 150 g protein · 2.6 L**.

The onboarding preview and the server use the **same function**, so what members see is exactly what's saved. The server recalculates itself and never trusts numbers sent by the browser.

## Streaks (logic/streak.ts)

Any log (water, weight, and later food and workouts) adds a row to `daily_activity` for that member and their local date. The streak is counted back from today:

- Today not logged yet? The streak still counts from yesterday until the day ends.
- A whole day missed → 0.
- Longest streak is kept.

No counter is stored, so it can never drift out of sync.

## Weight (logic/weight.ts)

- **7-day average**: today and the 6 days before.
- **Weekly change**: this week's average minus last week's.
- **Advice** for the goal. Gaining: under +0.1 kg is too slow (+200 kcal), +0.1 to +0.6 is on track, more is too fast (−200 kcal). Losing and maintaining mirror this.

## Weigh-in choice (not everyone has a scale)

Onboarding step 2 asks **"How often can you weigh yourself?"** (changeable from Settings):

| Choice | Weight card on Today |
| --- | --- |
| Every morning | Asks each day; shows the 7-day average |
| Once a week | Shows the last weight and "next weigh-in in N days"; asks again once 7 days have passed |
| I don't have a scale | Hidden from Today; Settings has a "Log a weight" box for when they find one |

The weekly trend works for daily and weekly weighers alike (it compares weekly averages). The streak counts any log, so members without a scale keep it going with water (and food from Phase 3). Rules: `weighInDue()` and `daysUntilNextWeighIn()` in `logic/weight.ts`, 3 tests.

## Days and timezones

A log belongs to the member's **own date** (timezone saved at onboarding), so 11 pm in Manila is still today. The API accepts today or up to 7 days back, for "I forgot to log yesterday".

## API (for the phone app later)

| Route | Does |
| --- | --- |
| `GET/PUT /api/v1/profile` | Read or save stats; PUT returns the targets |
| `GET /api/v1/days/today` (or a date) | Everything the Today screen shows, in one call |
| `POST /api/v1/water-logs` | `{ amountMl }` |
| `DELETE /api/v1/water-logs/:id` | Undo (only your own logs) |
| `PUT /api/v1/weigh-ins` | `{ weightKg }`, one per day (logging again replaces it) |

Every route checks the session **and** the membership (`requireMemberApi()`), and every query filters by the caller's own user id.

## Files

| File | What it does |
| --- | --- |
| `packages/shared/src/logic/{dates,targets,streak,weight}.ts` | The rules above, with 15 new tests |
| `packages/shared/src/schemas/logs.ts` | Onboarding, water and weigh-in checks |
| `apps/web/src/db/schema/tracking.ts` | `profiles`, `water_logs`, `weigh_ins`, `daily_activity` |
| `apps/web/src/server/services/tracking.service.ts` | Profile, water, weight, streak, `getDay()` |
| `apps/web/src/lib/api.ts` | adds `requireMemberApi()` |
| `apps/web/src/app/(app)/onboarding/` | The 3 steps (`components/onboarding/onboarding-flow.tsx`) |
| `apps/web/src/app/(app)/today/page.tsx` | Today |
| `apps/web/src/components/today/` | Water card (fills instantly), weigh-in card, log-weight form |
