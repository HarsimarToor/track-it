import type { Metadata } from "next";
import Link from "next/link";
import { APP } from "@track-it/shared";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatDate } from "@/lib/dates";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, membership, status } = await requireMember();

  let membershipText = "Admin: full access";
  if (membership) {
    if (membership.plan === "free") {
      membershipText = membership.endsAt ? `Free until ${formatDate(membership.endsAt)}` : "Free, no end date";
    } else if (membership.endsAt) {
      membershipText =
        status === "grace" ? `Ended ${formatDate(membership.endsAt)} (grace period)` : `Paid until ${formatDate(membership.endsAt)}`;
    }
  }

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Settings</h1>

      <section className="mt-8 rounded-3xl border border-edge bg-panel p-5">
        <p className="text-sm text-soft">Signed in as</p>
        <p className="mt-1 font-bold">{user.name}</p>
        <p className="text-soft">{user.email}</p>
      </section>

      <section className="mt-4 rounded-3xl border border-edge bg-panel p-5">
        <p className="text-sm text-soft">Membership</p>
        <p className="mt-1 font-bold">{membershipText}</p>
        {membership?.plan === "paid" && (
          <p className="mt-2 text-sm text-soft">
            To renew, send ₱{APP.membershipPricePhp} to Simar by GCash and message him. Paying early never loses
            days.
          </p>
        )}
      </section>

      {user.isAdmin && (
        <Link
          href="/admin"
          className="mt-4 flex min-h-14 items-center justify-between rounded-3xl border border-edge bg-panel px-5 font-semibold"
        >
          Admin <span aria-hidden="true">→</span>
        </Link>
      )}

      <SignOutButton className="mt-4 min-h-14 w-full rounded-3xl border border-edge bg-panel px-5 text-left font-semibold text-red-400" />
    </>
  );
}
