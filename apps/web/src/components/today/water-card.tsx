"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatWater } from "@track-it/shared";
import { Ring } from "@/components/ring";

type Props = {
  totalMl: number;
  goalMl: number;
  lastEntryId: string | null;
  entries: number;
  /** The day being logged (today, or a past day picked on Today). */
  date: string;
};

/**
 * Water: one tap adds a glass. The ring fills instantly (optimistic) while
 * the request saves in the background; if it fails, it goes back down.
 */
export function WaterCard({ totalMl, goalMl, lastEntryId, entries, date }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Amount added on this screen that the server hasn't confirmed yet.
  const [added, setAdded] = useState(0);
  // When fresh numbers arrive from the server, they already include it.
  const [seenTotal, setSeenTotal] = useState(totalMl);
  if (seenTotal !== totalMl) {
    setSeenTotal(totalMl);
    setAdded(0);
  }
  const shownMl = totalMl + added;
  const [custom, setCustom] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add(amountMl: number) {
    setError(null);
    setAdded((a) => a + amountMl);
    startTransition(async () => {
      const response = await fetch("/api/v1/water-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountMl, date }),
      }).catch(() => null);
      if (!response?.ok) {
        setAdded((a) => a - amountMl);
        setError("Couldn't save. Try again.");
        return;
      }
      router.refresh();
    });
  }

  function undo() {
    if (!lastEntryId) return;
    startTransition(async () => {
      await fetch(`/api/v1/water-logs/${lastEntryId}`, { method: "DELETE" });
      router.refresh();
    });
  }

  const left = Math.max(goalMl - shownMl, 0);

  return (
    <section className="rounded-3xl border border-edge bg-panel p-5">
      <div className="flex items-center gap-5">
        <Ring progress={shownMl / goalMl} colorClass="text-water" label="Water" value={formatWater(shownMl)} />
        <div className="min-w-0">
          <p className="font-bold">Water</p>
          <p className="text-sm text-soft">
            {left === 0 ? "Goal reached. Nice." : `${formatWater(left)} to go of ${formatWater(goalMl)}`}
          </p>
          {entries > 0 && (
            <button type="button" onClick={undo} disabled={pending} className="mt-1 text-sm font-semibold text-soft underline">
              Undo last
            </button>
          )}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[250, 500].map((ml) => (
          <button
            key={ml}
            type="button"
            onClick={() => add(ml)}
            disabled={pending}
            className="min-h-12 rounded-xl bg-water/15 font-semibold text-water disabled:opacity-60"
          >
            +{ml} ml
          </button>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const ml = Number(custom);
            if (ml >= 50 && ml <= 3000) {
              add(ml);
              setCustom("");
            } else setError("Between 50 and 3000 ml.");
          }}
          className="flex"
        >
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            inputMode="numeric"
            placeholder="ml"
            aria-label="Custom amount in ml"
            className="min-h-12 w-full min-w-0 rounded-xl border-2 border-edge bg-night px-3 text-center outline-none focus:border-water"
          />
        </form>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </section>
  );
}
