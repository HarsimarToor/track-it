# Phase 5 — log a past day, coach targets, delete account, privacy page

## What's new
- **Log a past day.** Today has ‹ › arrows: go back up to 7 days and log food, water and weight for that day. Workouts → "Log a workout for an earlier day". The streak still counts the real today.
- **Coach sets targets.** Admin → a member → Coach view → "Their targets". Save your own kcal / protein / water. The member sees "set by your coach" in Settings and in their targets step, and updating their stats won't overwrite yours. "Use the formula again" goes back to automatic.
- **Delete account.** Settings (and the renew screen) → "Delete my account" → type DELETE. Removes the account and everything logged. Admin → a member → "Delete member" does the same from your side. Your own admin account can't be deleted.
- **Privacy and terms** at `/privacy`, linked from the landing footer, the join checkbox and Settings. **Read it through** — especially the refund line under Membership — and change anything that isn't how you work.

## Steps (one push)
1. Extract the zip into `D:\Projects` → Replace.
2. In `D:\Projects\track-it`:
   ```
   pnpm db:generate
   pnpm db:migrate
   ```
   (adds one column, `targets_by_coach`, to the Ohio database). No `pnpm install` needed — no new packages.
3. Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
4. Try it locally with `pnpm dev`:
   - Today → ‹ → log water on yesterday → › back to today.
   - Admin → a member → set targets → sign in as them → Settings says "set by your coach".
   - Make a throwaway invite, join, then delete that account from Settings.
5. Push once:
   ```
   git add .
   git commit -m "Log past days, coach-set targets, delete account, privacy page"
   git push
   ```
   That's one Netlify deploy (15 credits).
