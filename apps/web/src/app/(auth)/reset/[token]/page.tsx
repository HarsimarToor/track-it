import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/reset-form";
import { findValidReset } from "@/server/services/password-reset.service";

export const metadata: Metadata = { title: "New password", robots: { index: false } };
export const dynamic = "force-dynamic";

/** /reset/<token>: a "choose a new password" link made in the admin. */
export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const reset = /^[A-Za-z0-9_-]{43}$/.test(token) ? await findValidReset(token) : null;

  if (!reset) {
    return (
      <>
        <h1 className="font-display text-3xl font-extrabold">This link doesn&apos;t work</h1>
        <p className="mt-3 text-soft">
          Reset links last 24 hours and work once. Message Simar for a new one.
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Choose a new password</h1>
      <p className="mt-2 text-soft">For {reset.email}. You&apos;ll be signed out on other devices.</p>
      <ResetForm token={token} />
    </>
  );
}
