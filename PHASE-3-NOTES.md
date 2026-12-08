# Phase 3: Food and label scanning

What you get: real food logging. The calorie and protein rings fill up, the line under them says what's left ("850 kcal left · 50 g protein to go"), and **+ Log food** opens a sheet with three ways in:

| Tab | How |
| --- | --- |
| **Foods** | Search 30 built-in foods + your own. Your usual foods come first with **last time's amount** pre-filled: + Log food → tap → Log it. Or **+ New food** from a label by hand |
| **Quick add** | Eating out: just a name, kcal and protein |
| **Scan label** | Photo of the Nutrition Facts → Gemini reads it → you check the numbers → saved to My foods and logged |

Also: **Copy yesterday** (shows when today is empty), remove any entry with ×, and **Settings → My foods**.

## Setup steps (Claude guides you one at a time)

1. Commit, extract → Replace.
2. `pnpm install` → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:secure` (15 tables) → `pnpm db:seed` (30 foods).
3. Google AI Studio → API key; add `GEMINI_API_KEY` and `GEMINI_MODEL` to `apps/web/.env.local` and to Netlify.
4. `pnpm dev`: log foods, quick add, scan a real label, copy yesterday.
5. Checks (31 tests), commit, push.

## How a scan works

```
phone: photo (3–8 MB) → shrunk to 1280 px JPEG (~200 KB) in the browser
   ▼
POST /api/v1/scan   session + membership ✓ · limit: 20 a day, 5 a minute ✓
   ▼
our server → Gemini (key only on the server) with a strict JSON shape:
   { readable, name, unit, kcalPer100, proteinPer100, servingSize }
   ▼
Zod re-checks it: not readable / out of range → "try a closer photo"
   ▼
editable card → you fix anything → saved to My foods → logged
```

The photo is never stored. If Gemini is down or not set up, members see "add it by hand", and everything else still works.

## Design choices

- **Snapshots:** a log copies the food's name and totals when you log it, so fixing or deleting a food never changes past days.
- **Per 100 g / 100 ml / 1 piece:** every food is stored per base amount; `portion()` in `packages/shared` does the maths for both the sheet's live preview and the server.
- **Scan limits in our own database** (the `scans` table), so there's no extra Upstash account.
- **Recently used first:** the food list is sorted by what you last logged, so "the usual" is always at the top.

## Files

| File | What it does |
| --- | --- |
| `packages/shared/src/logic/nutrition.ts` | `portion()`, `formatAmount()`, `remainingText()` (4 tests) |
| `packages/shared/src/schemas/food.ts` | Food, food log, copy and **scan result** schemas |
| `apps/web/src/db/schema/food.ts` | `foods`, `food_logs`, `scans` |
| `apps/web/scripts/seed-foods.ts` | `pnpm db:seed`: the 30 built-in foods |
| `apps/web/src/server/services/food.service.ts` | List (recent first), create, delete, log, copy day, day totals |
| `apps/web/src/server/services/scan.service.ts` | Daily and per-minute scan limits |
| `apps/web/src/server/services/activity.service.ts` | `markActive()`, shared by every kind of log |
| `apps/web/src/lib/gemini.ts` | Reads a label with Gemini (fetch + responseSchema + Zod) |
| `apps/web/src/app/api/v1/foods`, `food-logs`, `scan` | The API |
| `apps/web/src/components/food/log-food-sheet.tsx` | The bottom sheet: Foods, Quick add, Scan |
| `apps/web/src/components/food/*` | Food list, copy yesterday, delete food |
| `apps/web/src/app/(app)/settings/foods/` | My foods |
