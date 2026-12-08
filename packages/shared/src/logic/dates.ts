/**
 * Days belong to the member's own timezone: a glass of water at 11 pm in
 * Manila counts for today, not tomorrow (UTC). Dates travel as "YYYY-MM-DD".
 */

export type IsoDate = string;

export const DEFAULT_TIMEZONE = "Asia/Manila";

/** The calendar date it is right now in `timeZone`, e.g. "2026-12-08". */
export function localDate(now: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): IsoDate {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}

/** "2026-12-08" + 1 → "2026-12-09" (works across months and years). */
export function addDays(date: IsoDate, days: number): IsoDate {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}
