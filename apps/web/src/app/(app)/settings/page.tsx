import type { Metadata } from "next";
import Link from "next/link";
import { APP } from "@track-it/shared";
import { DeleteAccount } from "@/components/auth/delete-account";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { LogWeightForm } from "@/components/today/log-weight-form";
import { formatDate } from "@/lib/dates";
import { requireMember } from "@/lib/session";
import { getProfile } from "@/server/services/tracking.service";

export const metadata: Metadata = { title: "Settings" };

const frequencyLabel = { daily: "every morning", weekly: "once a week", none: "no scale" } as const;

export default async function SettingsPage() {
  const { user, membership, status } = await requireMember();
  const profile = await getProfile(user.id);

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

      {profile && (
        <section className="mt-4 rounded-3xl border border-edge bg-panel p-5">
          <p className="text-sm text-soft">
            Daily targets{profile.targetsByCoach && <span className="text-flame"> · set by your coach</span>}
          </p>
          <p className="mt-1 font-bold">
            {profile.kcalTarget.toLocaleString("en-PH")} kcal · {profile.proteinTargetG} g protein ·{" "}
            {(profile.waterGoalMl / 1000).toFixed(1)} L water
          </p>
          <p className="mt-3 text-sm text-soft">
            Weigh-ins:{" "}
            <span className="font-semibold text-chalk">{frequencyLabel[profile.weighInFrequency]}</span>
          </p>
          <Link href="/onboarding" className="mt-2 inline-block text-sm font-semibold text-flame underline">
            Update my stats, targets and weigh-ins
          </Link>
        </section>
      )}

      <Link
        href="/settings/foods"
        className="mt-4 flex min-h-14 items-center justify-between rounded-3xl border border-edge bg-panel px-5 font-semibold"
      >
        My foods <span aria-hidden="true">→</span>
      </Link>

      {profile?.weighInFrequency === "none" && (
        <section className="mt-4 rounded-3xl border border-edge bg-panel p-5">
          <p className="font-bold">Log a weight</p>
          <p className="text-sm text-soft">Found a scale, at the gym or at home? Save today&apos;s weight here.</p>
          <LogWeightForm />
        </section>
      )}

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

      <p className="mt-6 text-center text-sm text-soft">
        <Link href="/privacy" className="underline">
          Privacy and terms
        </Link>
      </p>
      {!user.isAdmin && <DeleteAccount />}
    </>
  );
}
