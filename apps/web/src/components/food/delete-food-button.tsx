"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteFoodButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!window.confirm(`Delete "${name}" from My foods? Days you already logged stay the same.`)) return;
        setBusy(true);
        await fetch(`/api/v1/foods/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="min-h-10 rounded-full px-3 text-sm font-semibold text-red-400 disabled:opacity-50"
    >
      Delete
    </button>
  );
}
