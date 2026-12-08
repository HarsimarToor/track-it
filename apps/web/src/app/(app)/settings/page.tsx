import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Settings</h1>

      <section className="mt-8 rounded-3xl border border-edge bg-panel p-5">
        <p className="text-sm text-soft">Signed in as</p>
        <p className="mt-1 font-bold">{user.name}</p>
        <p className="text-soft">{user.email}</p>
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
