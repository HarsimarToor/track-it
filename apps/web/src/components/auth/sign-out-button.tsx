"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

/** Deletes this device's session (the row and the cookie), then goes to sign-in. */
export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/sign-in");
        router.refresh();
      }}
      className={className}
    >
      Sign out
    </button>
  );
}
