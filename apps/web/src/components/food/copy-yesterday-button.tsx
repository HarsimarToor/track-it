"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Same meals as yesterday? One tap copies them to today. */
export function CopyYesterdayButton({ from, to, count }: { from: string; to: string; count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/v1/food-logs/copy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from, to }),
        });
        router.refresh();
      }}
      className="mt-3 min-h-11 w-full rounded-full border-2 border-edge text-sm font-semibold disabled:opacity-60"
    >
      {busy ? "Copying…" : `Copy the day before's ${count} ${count === 1 ? "food" : "foods"}`}
    </button>
  );
}
