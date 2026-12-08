"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { inputClass, primaryButtonClass } from "./fields";

export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== String(form.get("confirm"))) return setError("The passwords don't match.");

    setBusy(true);
    setError(null);
    const response = await fetch("/api/v1/password-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? data.errors?.password ?? "Something went wrong. Try again.");
      setBusy(false);
      return;
    }
    router.replace("/sign-in?reset=1");
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-4">
      <label className="block text-sm font-semibold">
        New password (10+ characters)
        <input name="password" type="password" autoComplete="new-password" required className={inputClass} />
      </label>
      <label className="block text-sm font-semibold">
        New password again
        <input name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-400">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={primaryButtonClass}>
        {busy ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
