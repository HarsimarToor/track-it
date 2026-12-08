"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatAmount, type FoodUnit } from "@track-it/shared";

type Entry = { id: string; name: string; amount: number | null; unit: FoodUnit | null; kcal: number; proteinG: number };

/** Today's food, with a remove button on each line. */
export function FoodList({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const [removing, setRemoving] = useState<string | null>(null);

  async function remove(id: string) {
    setRemoving(id);
    await fetch(`/api/v1/food-logs/${id}`, { method: "DELETE" });
    router.refresh();
    setRemoving(null);
  }

  if (entries.length === 0) return null;

  return (
    <ul className="mt-4 divide-y divide-edge border-t border-edge">
      {entries.map((entry) => (
        <li key={entry.id} className={`flex items-center gap-3 py-3 ${removing === entry.id ? "opacity-40" : ""}`}>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{entry.name}</span>
            <span className="block text-xs text-soft">
              {entry.amount !== null && entry.unit ? `${formatAmount(entry.amount, entry.unit)} · ` : "Quick add · "}
              {entry.kcal} kcal · {Math.round(entry.proteinG)} g protein
            </span>
          </span>
          <button
            type="button"
            onClick={() => remove(entry.id)}
            disabled={removing !== null}
            aria-label={`Remove ${entry.name}`}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-xl text-soft hover:bg-night hover:text-chalk"
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
