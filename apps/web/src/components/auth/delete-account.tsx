"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

/**
 * "Delete my account": removes the account and everything logged, for good.
 * Typing DELETE makes it impossible to do by accident.
 */
export function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    const response = await fetch("/api/v1/me", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: typed }),
    }).catch(() => null);
    if (!response?.ok) {
      setError("Couldn't delete your account. Try again, or message Simar.");
      setBusy(false);
      return;
    }
    await authClient.signOut().catch(() => {});
    router.replace("/sign-in?deleted=1");
    router.refresh();
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-4 min-h-12 w-full text-sm font-semibold text-soft underline">
        Delete my account
      </button>
    );
  }

  return (
    <section className="mt-4 rounded-3xl border border-red-400/40 bg-red-500/10 p-5">
      <p className="font-bold text-red-300">Delete your account?</p>
      <p className="mt-2 text-sm text-soft">
        This permanently deletes your account and everything you logged: food, water, weight, workouts and progress.
        It can&apos;t be undone. It doesn&apos;t refund any time left on your membership.
      </p>
      <label className="mt-3 block text-sm font-semibold">
        Type DELETE to confirm
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          className="mt-1 block min-h-12 w-full rounded-xl border-2 border-edge bg-night px-3 text-base outline-none focus:border-red-400"
        />
      </label>
      {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className="min-h-12 flex-1 rounded-full border-2 border-edge font-semibold">
          Cancel
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={typed !== "DELETE" || busy}
          className="min-h-12 flex-1 rounded-full bg-red-500 font-semibold text-white disabled:opacity-40"
        >
          {busy ? "Deleting…" : "Delete forever"}
        </button>
      </div>
    </section>
  );
}
