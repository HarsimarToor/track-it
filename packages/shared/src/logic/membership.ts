import { APP } from "../constants/app";

/**
 * Membership rules, shared by the website, the API and (later) the phone app.
 *
 *   active ──(end date)──▶ grace (3 days, full access + renew banner) ──▶ expired
 *   any ──(you revoke)──▶ cancelled
 *
 * A free membership with no end date is active forever.
 */

export type MembershipPlan = "paid" | "free";
export type MembershipStatus = "active" | "grace" | "expired" | "cancelled";

export type MembershipLike = {
  endsAt: Date | null;
  cancelledAt: Date | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function membershipStatus(membership: MembershipLike, now: Date = new Date()): MembershipStatus {
  if (membership.cancelledAt) return "cancelled";
  if (!membership.endsAt) return "active";
  if (now < membership.endsAt) return "active";
  if (now.getTime() < membership.endsAt.getTime() + APP.graceDays * DAY_MS) return "grace";
  return "expired";
}

/** Can they use the app? Grace still counts, so nobody is locked out the minute a month ends. */
export function hasAccess(status: MembershipStatus) {
  return status === "active" || status === "grace";
}

/**
 * The new end date after a payment. Days are added to whichever is later,
 * today or the current end date, so paying early never loses days.
 */
export function extendedEndsAt(currentEndsAt: Date | null, now: Date = new Date(), days: number = APP.membershipDays) {
  const from = currentEndsAt && currentEndsAt > now ? currentEndsAt : now;
  return new Date(from.getTime() + days * DAY_MS);
}

/** Whole days until the end date (0 on the last day, negative once it has passed). */
export function daysLeft(endsAt: Date, now: Date = new Date()) {
  return Math.ceil((endsAt.getTime() - now.getTime()) / DAY_MS) - 1;
}
