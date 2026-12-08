import { addDays, type IsoDate } from "./dates";
import type { Goal } from "./targets";

/**
 * Bodyweight jumps around by a kilo from water and salt. The 7-day average
 * shows the real trend, and the weekly rate compares this week's average
 * with last week's.
 */

export type WeighIn = { date: IsoDate; weightKg: number };

/**
 * How often a member can weigh themselves. Not everyone owns a scale, so
 * the app only asks as often as they chose:
 *   daily  → every morning
 *   weekly → once 7 days have passed since the last weigh-in
 *   none   → never asks (they can still log one from Settings)
 */
export const WEIGH_IN_FREQUENCIES = ["daily", "weekly", "none"] as const;
export type WeighInFrequency = (typeof WEIGH_IN_FREQUENCIES)[number];

export function weighInDue(frequency: WeighInFrequency, lastDate: IsoDate | null, today: IsoDate) {
  if (frequency === "none") return false;
  if (!lastDate) return true;
  if (frequency === "daily") return lastDate < today;
  return addDays(lastDate, 7) <= today;
}

/** Weekly weighers: days until the next one is due (0 = today). */
export function daysUntilNextWeighIn(lastDate: IsoDate, today: IsoDate) {
  const next = new Date(`${addDays(lastDate, 7)}T00:00:00Z`).getTime();
  const now = new Date(`${today}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((next - now) / 86_400_000));
}

function averageBetween(entries: WeighIn[], from: IsoDate, to: IsoDate) {
  const inRange = entries.filter((e) => e.date >= from && e.date <= to);
  if (inRange.length === 0) return null;
  return inRange.reduce((sum, e) => sum + e.weightKg, 0) / inRange.length;
}

export function weightTrend(entries: WeighIn[], today: IsoDate) {
  const thisWeek = averageBetween(entries, addDays(today, -6), today);
  const lastWeek = averageBetween(entries, addDays(today, -13), addDays(today, -7));
  return {
    average: thisWeek,
    weeklyChange: thisWeek !== null && lastWeek !== null ? thisWeek - lastWeek : null,
  };
}

/** One short line of advice for the weekly change, given the member's goal. */
export function rateAdvice(weeklyChange: number, goal: Goal): string {
  const kg = Math.abs(weeklyChange).toFixed(1);
  if (goal === "gain") {
    if (weeklyChange < 0.1) return `Up ${weeklyChange > 0 ? kg : "0.0"} kg this week. Too slow: add about 200 kcal a day.`;
    if (weeklyChange <= 0.6) return `Up ${kg} kg this week. Right on track.`;
    return `Up ${kg} kg this week. A bit fast: trim about 200 kcal so it's mostly muscle.`;
  }
  if (goal === "lose") {
    if (weeklyChange > -0.2) return `${weeklyChange > 0 ? "Up" : "Down"} ${kg} kg this week. Too slow: cut about 200 kcal a day.`;
    if (weeklyChange >= -1) return `Down ${kg} kg this week. Right on track.`;
    return `Down ${kg} kg this week. Too fast: eat about 200 kcal more to keep your strength.`;
  }
  return Math.abs(weeklyChange) <= 0.3
    ? `Steady this week (${weeklyChange >= 0 ? "+" : "−"}${kg} kg). Right on track.`
    : `${weeklyChange > 0 ? "Up" : "Down"} ${kg} kg this week. Adjust about 200 kcal to hold steady.`;
}
