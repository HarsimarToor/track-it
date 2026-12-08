import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/auth/join-form";
import { findValidInvite } from "@/server/services/invite.service";

export const metadata: Metadata = { title: "Join", robots: { index: false } };
export const dynamic = "force-dynamic";

/** /join/<token>: the invite link. Checks it before showing the form. */
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = /^[A-Za-z0-9_-]{43}$/.test(token) ? await findValidInvite(token) : null;

  if (!invite) {
    return (
      <>
        <h1 className="font-display text-3xl font-extrabold">This link doesn&apos;t work</h1>
        <p className="mt-3 text-soft">
          It may have expired (links last 7 days) or already been used. Message Simar for a new one.
        </p>
        <Link href="/sign-in" className="mt-6 inline-block font-semibold underline">
          Already joined? Sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Welcome to TRACK IT</h1>
      <p className="mt-2 text-soft">
        {invite.plan === "free" ? "Simar gave you free access." : "Your membership is paid."} Set up your
        login to start.
      </p>
      <JoinForm token={token} email={invite.email} />
    </>
  );
}
