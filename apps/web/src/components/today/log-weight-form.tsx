"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

/** A weight box + Save. Used on Today and, for members without a scale, in Settings. */
export function LogWeightForm({
  initial,
  onSaved,
  date,
}: {
  initial?: number | null;
  onSaved?: () => void;
  /** Leave out for today. */
  date?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial ? String(initial) : "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function save(event: FormEvent) {
    event.preventDefault();
    const weightKg = Number(value);
    if (!(weightKg >= 30 && weightKg <= 250)) return setError("Enter your weight in kg, e.g. 72.4");
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/v1/weigh-ins", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weightKg, date }),
      }).catch(() => null);
      if (!response?.ok) return setError("Couldn't save. Try again.");
      setSaved(true);
      onSaved?.();
      router.refresh();
    });
  }

  return (
    <form onSubmit={save} className="mt-3">
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          inputMode="decimal"
          placeholder="kg"
          aria-label="Weight in kg"
          className="min-h-12 w-full min-w-0 rounded-xl border-2 border-edge bg-night px-4 text-lg outline-none focus:border-flame"
        />
        <button type="submit" disabled={pending} className="min-h-12 rounded-xl bg-flame px-5 font-semibold text-flame-ink disabled:opacity-60">
          {pending ? "…" : saved ? "Saved ✓" : "Save"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
}
