import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { APP, hasAccess } from "@track-it/shared";
import { DeleteAccount } from "@/components/auth/delete-account";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatDate } from "@/lib/dates";
import { getAccess, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Renew", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Where members land when their membership has ended or was revoked. Their data is kept. */
export default async function RenewPage() {
  const user = await requireUser();
  const { membership, status } = await getAccess(user);
  if (hasAccess(status)) redirect("/today");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <p className="font-display text-xl font-extrabold">
        TRACK <span className="text-flame">IT</span>
      </p>
      <h1 className="font-display mt-8 text-3xl font-extrabold">
        {status === "cancelled" ? "Your access is paused" : "Your membership has ended"}
      </h1>
      <p className="mt-3 text-soft">
        {membership?.endsAt && status === "expired" ? `It ended on ${formatDate(membership.endsAt)}. ` : ""}
        Everything you logged is saved and comes back as soon as you renew.
      </p>
      <div className="mt-6 rounded-3xl border border-edge bg-panel p-5">
        <p className="font-bold">
          ₱{APP.membershipPricePhp} for {APP.membershipDays} days
        </p>
        <p className="mt-2 text-sm text-soft">
          Send it to Simar by GCash, then message him. He&apos;ll switch your access back on.
        </p>
      </div>
      <a
        href={APP.coachUrl}
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-flame font-semibold text-flame-ink"
      >
        Contact Simar
      </a>
      <SignOutButton className="mt-4 min-h-12 font-semibold text-soft" />
      <DeleteAccount />
    </main>
  );
}
