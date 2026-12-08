import { addDays, type IsoDate } from "./dates";

/**
 * Daily streak. A day counts when the member logs anything that day
 * (food, water, weight or a workout), in their own timezone.
 *
 * Today not logged yet doesn't break the streak: it still runs from
 * yesterday until the day is over. A whole missed day resets it to 0.
 */
export function calculateStreak(activeDates: Iterable<IsoDate>, today: IsoDate) {
  const days = new Set(activeDates);

  let current = 0;
  let day = days.has(today) ? today : addDays(today, -1);
  while (days.has(day)) {
    current++;
    day = addDays(day, -1);
  }

  let longest = 0;
  let run = 0;
  let previous: IsoDate | null = null;
  for (const date of [...days].sort()) {
    run = previous && addDays(previous, 1) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = date;
  }

  return { current, longest, loggedToday: days.has(today) };
}

/** Milestones that unlock a share card (Phase 5). */
export const STREAK_MILESTONES = [7, 30, 100] as const;
