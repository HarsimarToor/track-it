"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { acceptInviteSchema } from "@track-it/shared";
import { authClient } from "@/lib/auth-client";
import { inputClass, primaryButtonClass } from "./fields";

/** Name + password for a new member. Checked here first, then again on the server. */
export function JoinForm({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const values = {
      token,
      name: String(form.get("name")),
      password,
      consent: form.get("consent") === "on",
    };

    const checked = acceptInviteSchema.safeParse(values);
    const next: Record<string, string> = {};
    if (!checked.success) {
      for (const issue of checked.error.issues) next[String(issue.path[0])] ??= issue.message;
    }
    if (password !== String(form.get("confirm"))) next.confirm = "The passwords don't match";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    const response = await fetch("/api/v1/invites/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setErrors(data.errors ?? { form: data.error ?? "Something went wrong. Try again." });
      setBusy(false);
      return;
    }

    // Account made: sign straight in with the same details.
    await authClient.signIn.email({ email, password });
    router.replace("/today");
    router.refresh();
  }

  const error = (field: string) =>
    errors[field] ? <span className="mt-1 block text-sm font-medium text-red-400">{errors[field]}</span> : null;

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-4">
      <label className="block text-sm font-semibold">
        Email
        <input value={email} readOnly className={`${inputClass} opacity-70`} />
      </label>
      <label className="block text-sm font-semibold">
        Your name
        <input name="name" autoComplete="given-name" required maxLength={60} className={inputClass} />
        {error("name")}
      </label>
      <label className="block text-sm font-semibold">
        Password (10+ characters)
        <input name="password" type="password" autoComplete="new-password" required minLength={10} className={inputClass} />
        {error("password")}
      </label>
      <label className="block text-sm font-semibold">
        Password again
        <input name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
        {error("confirm")}
      </label>
      <label className="flex items-start gap-3 rounded-xl bg-panel p-3 text-sm">
        <input type="checkbox" name="consent" className="mt-0.5 size-5 shrink-0 accent-flame" />
        <span>
          I agree that Simar, my coach, can see what I log (food, water, weight, workouts) to coach me, and to the{" "}
          <Link href="/privacy" target="_blank" className="font-semibold text-flame underline">
            privacy and terms
          </Link>
          .
        </span>
      </label>
      {error("consent")}
      {error("form")}
      {error("token")}
      <button type="submit" disabled={busy} className={primaryButtonClass}>
        {busy ? "Creating your account…" : "Join TRACK IT"}
      </button>
    </form>
  );
}
