/** Dates as members and you see them: Philippine time. */

const dateFormat = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" });
const dateTimeFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

export const formatDate = (date: Date) => dateFormat.format(date);
export const formatDateTime = (date: Date) => dateTimeFormat.format(date);

/** "2026-12-31" (from a date picker) → the last moment of that day in Manila. */
export function endOfManilaDay(isoDate: string) {
  return new Date(`${isoDate}T23:59:59.999+08:00`);
}

/** A Date → "2026-12-31" in Manila, for a date picker's default value. */
export function manilaIsoDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(date);
}
