"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Opens the workout for a day (today unless `date` is given), creating it the first time. */
export function StartWorkoutButton({ label, date, className }: { label: string; date?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const response = await fetch("/api/v1/workouts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date }),
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok) router.push(`/workouts/${data.id}`);
        else setBusy(false);
      }}
      className={className ?? "mt-6 min-h-14 w-full rounded-full bg-flame text-lg font-bold text-flame-ink disabled:opacity-60"}
    >
      {busy ? "Opening…" : label}
    </button>
  );
}
