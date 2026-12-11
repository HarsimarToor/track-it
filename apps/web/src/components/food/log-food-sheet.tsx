"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type FormEvent } from "react";
import { formatAmount, LIMITS, portion, type FoodUnit, type ScanResult } from "@track-it/shared";
import { shrinkImage } from "@/lib/shrink-image";

/** A food as GET /api/v1/foods returns it. */
type Food = {
  id: string;
  name: string;
  unit: FoodUnit;
  baseAmount: number;
  kcal: number;
  proteinG: number;
  amount: number;
  mine: boolean;
};

type Tab = "foods" | "quick" | "scan";

/** The day being logged; every tab adds it to what it saves. */
const LogDate = createContext<string | undefined>(undefined);

const field =
  "mt-1 block min-h-12 w-full rounded-xl border-2 border-edge bg-night px-3 text-base text-chalk outline-none focus:border-flame";
const primary = "min-h-12 w-full rounded-full bg-flame font-semibold text-flame-ink disabled:opacity-60";

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = response ? await response.json().catch(() => ({})) : {};
  return { ok: Boolean(response?.ok), data };
}

/**
 * "+ Log food": a bottom sheet (thumb-friendly on phones) with three ways in:
 *   Foods     your usual foods first, amount pre-filled from last time → Log
 *   Quick add just a name, calories and protein
 *   Scan      photo of the nutrition label → Gemini fills it in → check → Log
 */
export function LogFoodSheet({ date }: { date: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("foods");

  function done() {
    setOpen(false);
    router.refresh();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTab("foods");
          setOpen(true);
        }}
        className="mt-4 min-h-14 w-full rounded-full bg-flame text-lg font-bold text-flame-ink"
      >
        + Log food
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Log food"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-edge bg-panel px-5 pt-3 pb-[max(5rem,env(safe-area-inset-bottom))]"
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-edge" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold">Log food</h2>
              <button type="button" onClick={() => setOpen(false)} className="min-h-10 px-2 text-sm font-semibold text-soft">
                Close
              </button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-full bg-night p-1" role="tablist">
              {(
                [
                  ["foods", "Foods"],
                  ["quick", "Quick add"],
                  ["scan", "Scan label"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                  className={`min-h-10 rounded-full text-sm font-semibold ${tab === value ? "bg-panel text-chalk" : "text-soft"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <LogDate.Provider value={date}>
              <div className="mt-4">
                {tab === "foods" && <FoodsTab onLogged={done} />}
                {tab === "quick" && <QuickTab onLogged={done} />}
                {tab === "scan" && <ScanTab onLogged={done} />}
              </div>
            </LogDate.Provider>
          </div>
        </div>
      )}
    </>
  );
}

// ── Foods: search, pick, amount, log ───────────────────────────────────

function FoodsTab({ onLogged }: { onLogged: () => void }) {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[] | null>(null);
  const [picked, setPicked] = useState<Food | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    // Wait for a pause in typing before asking the server.
    const timer = setTimeout(() => {
      fetch(`/api/v1/foods?q=${encodeURIComponent(query)}`)
        .then((r) => (r.ok ? r.json() : { foods: [] }))
        .then((data: { foods: Food[] }) => setFoods(data.foods))
        .catch(() => setFoods([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  if (picked) return <AmountStep food={picked} onBack={() => setPicked(null)} onLogged={onLogged} />;
  if (creating) return <NewFoodForm initialName={query} onCancel={() => setCreating(false)} onCreated={setPicked} />;

  return (
    <>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search: rice, egg, chicken…"
        aria-label="Search foods"
        className={field}
      />
      <ul className="mt-3 max-h-[45dvh] divide-y divide-edge overflow-y-auto">
        {foods === null && <li className="py-4 text-sm text-soft">Loading…</li>}
        {foods?.length === 0 && <li className="py-4 text-sm text-soft">Nothing found. Add it as a new food below.</li>}
        {foods?.map((food) => {
          const totals = portion(food, food.amount);
          return (
            <li key={food.id}>
              <button type="button" onClick={() => setPicked(food)} className="flex w-full items-center gap-3 py-3 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {food.name}
                    {food.mine && <span className="ml-2 text-xs text-flame">mine</span>}
                  </span>
                  <span className="block text-xs text-soft">
                    {formatAmount(food.amount, food.unit)} · {totals.kcal} kcal · {Math.round(totals.proteinG)} g protein
                  </span>
                </span>
                <span aria-hidden="true" className="text-soft">
                  ›
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setCreating(true)} className="mt-3 min-h-11 w-full rounded-full border-2 border-edge text-sm font-semibold">
        + New food
      </button>
    </>
  );
}

function AmountStep({ food, onBack, onLogged }: { food: Food; onBack: () => void; onLogged: () => void }) {
  const date = useContext(LogDate);
  const [amount, setAmount] = useState(String(food.amount));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const value = Number(amount);
  const valid = value > 0 && value <= 5000;
  const totals = portion(food, valid ? value : 0);
  const step = food.unit === "piece" ? 1 : food.unit === "ml" ? 50 : 10;

  async function log() {
    if (!valid) return setError("Enter an amount.");
    setBusy(true);
    const { ok, data } = await postJson("/api/v1/food-logs", { foodId: food.id, amount: value, date });
    if (!ok) {
      setError(data.error ?? data.errors?.amount ?? "Couldn't save. Try again.");
      setBusy(false);
      return;
    }
    onLogged();
  }

  return (
    <>
      <button type="button" onClick={onBack} className="text-sm font-semibold text-soft">
        ← Back
      </button>
      <p className="mt-2 text-lg font-bold">{food.name}</p>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setAmount(String(Math.max(step, value - step)))}
          aria-label="Less"
          className="size-12 shrink-0 rounded-full border-2 border-edge text-xl font-bold"
        >
          −
        </button>
        <label className="flex-1">
          <span className="sr-only">Amount</span>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            className="min-h-12 w-full rounded-xl border-2 border-edge bg-night text-center text-2xl font-bold outline-none focus:border-flame"
          />
        </label>
        <span className="w-14 text-soft">{food.unit === "piece" ? (value === 1 ? "piece" : "pieces") : food.unit}</span>
        <button
          type="button"
          onClick={() => setAmount(String((valid ? value : 0) + step))}
          aria-label="More"
          className="size-12 shrink-0 rounded-full border-2 border-edge text-xl font-bold"
        >
          +
        </button>
      </div>
      <p className="mt-4 text-center">
        <span className="font-display text-3xl font-extrabold text-kcal">{totals.kcal}</span> <span className="text-soft">kcal</span>
        <span className="mx-2 text-soft">·</span>
        <span className="font-display text-3xl font-extrabold text-protein">{Math.round(totals.proteinG)}</span>{" "}
        <span className="text-soft">g protein</span>
      </p>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <button type="button" onClick={log} disabled={busy} className={`${primary} mt-4`}>
        {busy ? "Logging…" : "Log it"}
      </button>
    </>
  );
}

function NewFoodForm({
  initialName,
  onCancel,
  onCreated,
}: {
  initialName: string;
  onCancel: () => void;
  onCreated: (food: Food) => void;
}) {
  const [unit, setUnit] = useState<FoodUnit>("g");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const per = unit === "piece" ? "1 piece" : `100 ${unit}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { ok, data } = await postJson("/api/v1/foods", {
      name: form.get("name"),
      unit,
      kcal: form.get("kcal"),
      proteinG: form.get("proteinG"),
      defaultAmount: form.get("defaultAmount"),
    });
    setBusy(false);
    if (!ok) return setError(Object.values(data.errors ?? {})[0] as string ?? "Check the numbers.");
    onCreated(data.food);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <button type="button" onClick={onCancel} className="text-sm font-semibold text-soft">
        ← Back
      </button>
      <label className="block text-sm font-semibold">
        Name
        <input name="name" defaultValue={initialName} required maxLength={80} className={field} />
      </label>
      <div className="grid grid-cols-3 gap-1 rounded-full bg-night p-1">
        {(["g", "ml", "piece"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setUnit(option)}
            className={`min-h-10 rounded-full text-sm font-semibold ${unit === option ? "bg-panel text-chalk" : "text-soft"}`}
          >
            {option === "piece" ? "per piece" : `per 100 ${option}`}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-semibold">
          kcal per {per}
          <input name="kcal" inputMode="decimal" required className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Protein (g) per {per}
          <input name="proteinG" inputMode="decimal" required className={field} />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Usual amount ({unit === "piece" ? "pieces" : unit})
        <input name="defaultAmount" inputMode="decimal" defaultValue={unit === "piece" ? 1 : 100} key={unit} required className={field} />
      </label>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={busy} className={primary}>
        {busy ? "Saving…" : "Save to My foods"}
      </button>
    </form>
  );
}

// ── Quick add: just the totals ─────────────────────────────────────────

function QuickTab({ onLogged }: { onLogged: () => void }) {
  const date = useContext(LogDate);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { ok, data } = await postJson("/api/v1/food-logs", {
      name: form.get("name"),
      kcal: form.get("kcal"),
      proteinG: form.get("proteinG") || 0,
      date,
    });
    if (!ok) {
      setBusy(false);
      return setError(Object.values(data.errors ?? {})[0] as string ?? data.error ?? "Check the numbers.");
    }
    onLogged();
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-soft">Eating out? Put in your best guess; close is better than nothing.</p>
      <label className="block text-sm font-semibold">
        What was it?
        <input name="name" required maxLength={80} placeholder="Chicken inasal with rice" className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-semibold">
          kcal
          <input name="kcal" inputMode="numeric" required className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Protein (g)
          <input name="proteinG" inputMode="numeric" className={field} />
        </label>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={busy} className={primary}>
        {busy ? "Logging…" : "Log it"}
      </button>
    </form>
  );
}

// ── Scan: photo → Gemini → check → log ─────────────────────────────────

function ScanTab({ onLogged }: { onLogged: () => void }) {
  const date = useContext(LogDate);
  const [state, setState] = useState<"idle" | "reading" | "result">("idle");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setState("reading");
    try {
      const image = await shrinkImage(file, LIMITS.scanImageMaxSide);
      const body = new FormData();
      body.append("image", image, "label.jpg");
      const response = await fetch("/api/v1/scan", { method: "POST", body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Couldn't read that label.");
      setResult(data.result);
      setNote(`${data.remainingToday} scans left today`);
      setState("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't read that label.");
      setState("idle");
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!result) return;
    const form = new FormData(event.currentTarget);
    const unit = form.get("unit") === "ml" ? "ml" : "g";
    const amount = form.get("amount");
    setBusy(true);
    // Saved to My foods first (so next time it's two taps), then logged.
    const created = await postJson("/api/v1/foods", {
      name: form.get("name"),
      unit,
      kcal: form.get("kcal"),
      proteinG: form.get("proteinG"),
      defaultAmount: amount,
      source: "scan",
    });
    if (!created.ok) {
      setBusy(false);
      return setError(Object.values(created.data.errors ?? {})[0] as string ?? "Check the numbers.");
    }
    const logged = await postJson("/api/v1/food-logs", { foodId: created.data.food.id, amount, date });
    if (!logged.ok) {
      setBusy(false);
      return setError(logged.data.errors?.amount ?? "Saved to My foods, but couldn't log it. Try from Foods.");
    }
    onLogged();
  }

  if (state === "result" && result) {
    return (
      <form onSubmit={save} className="space-y-3">
        <p className="rounded-xl bg-night p-3 text-sm text-soft">Check the numbers against the label and fix anything that&apos;s off.</p>
        <label className="block text-sm font-semibold">
          Name
          <input name="name" defaultValue={result.name || "Scanned food"} required maxLength={80} className={field} />
        </label>
        <input type="hidden" name="unit" value={result.unit} />
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-semibold">
            kcal per 100 {result.unit}
            <input name="kcal" defaultValue={result.kcalPer100} inputMode="decimal" required className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Protein per 100 {result.unit}
            <input name="proteinG" defaultValue={result.proteinPer100} inputMode="decimal" required className={field} />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          How much did you have? ({result.unit})
          <input name="amount" defaultValue={result.servingSize ?? 100} inputMode="decimal" required className={field} />
        </label>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className={primary}>
          {busy ? "Saving…" : "Save and log"}
        </button>
        {note && <p className="text-center text-xs text-soft">{note}</p>}
      </form>
    );
  }

  return (
    <div className="text-center">
      <p className="text-sm text-soft">
        Take a clear photo of the <span className="font-semibold text-chalk">Nutrition Facts</span> on the pack. The photo is
        read, then thrown away.
      </p>
      <label
        className={`mt-4 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-edge ${state === "reading" ? "opacity-60" : ""}`}
      >
        <span className="text-3xl" aria-hidden="true">
          📷
        </span>
        <span className="mt-2 font-semibold">{state === "reading" ? "Reading label…" : "Take or choose a photo"}</span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          disabled={state === "reading"}
          onChange={(e) => pick(e.target.files?.[0])}
          className="sr-only"
        />
      </label>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </div>
  );
}
