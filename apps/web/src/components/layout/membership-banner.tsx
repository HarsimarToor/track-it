import Link from "next/link";
import { daysLeft, type MembershipStatus } from "@track-it/shared";
import type { MembershipRow } from "@/server/services/membership.service";

/**
 * A one-line reminder at the top of every member screen:
 *   - paid membership ending within 5 days
 *   - in the 3-day grace period after it ended
 * Nothing for free members, admins, or anyone with plenty of time left.
 */
export function MembershipBanner({ membership, status }: { membership: MembershipRow | null; status: MembershipStatus }) {
  if (!membership?.endsAt) return null;

  let text: string | null = null;
  if (status === "grace") {
    text = "Your membership has ended. Renew in the next few days to keep logging.";
  } else if (status === "active" && membership.plan === "paid") {
    const left = daysLeft(membership.endsAt);
    if (left <= 5) text = left <= 0 ? "Your membership ends today." : `Your membership ends in ${left} day${left === 1 ? "" : "s"}.`;
  }
  if (!text) return null;

  return (
    <Link
      href="/settings"
      className="mb-6 block rounded-2xl border border-flame/40 bg-flame/10 px-4 py-3 text-sm font-medium text-flame"
    >
      {text} <span className="underline">Renew</span>
    </Link>
  );
}
