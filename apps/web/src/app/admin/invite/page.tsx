import type { Metadata } from "next";
import Link from "next/link";
import { InviteForm } from "@/components/admin/invite-form";

export const metadata: Metadata = { title: "Invite" };

export default function InvitePage() {
  return (
    <>
      <Link href="/admin" className="text-sm font-semibold text-soft hover:text-chalk">
        ← Members
      </Link>
      <h1 className="font-display mt-3 mb-2 text-3xl font-extrabold">Invite a member</h1>
      <p className="mb-6 text-soft">
        Make a one-time link and send it on Messenger. They open it, choose a password, and they&apos;re in.
      </p>
      <InviteForm />
    </>
  );
}
