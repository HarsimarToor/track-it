"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ageFrom, calculateTargets, onboardingSchema, type Goal, type WeighInFrequency } from "@track-it/shared";
import { inputClass, primaryButtonClass } from "@/components/auth/fields";

type Values = {
  sex: "male" | "female" | "";
  birthYear: string;
  heightCm: string;
  weightKg: string;
  goalWeightKg: string;
  trainingDays: string;
  weighInFrequency: WeighInFrequency | "";
};

const empty: Values = {
  sex: "",
  birthYear: "",
  heightCm: "",
  weightKg: "",
  goalWeightKg: "",
  trainingDays: "4",
  weighInFrequency: "",
};

const frequencyOptions: { value: WeighInFrequency; label: string; hint: string }[] = [
  { value: "daily", label: "Every morning", hint: "Best: the 7-day average shows your real trend" },
  { value: "weekly", label: "Once a week", hint: "Same day and time each week, e.g. Monday morning" },
  { value: "none", label: "I don't have a scale", hint: "No problem. Your coach will check in on calls" },
];

/** Which fields each step asks for (checked before moving on). */
const stepFields = [
  ["sex", "birthYear", "heightCm", "weightKg"],
  ["goalWeightKg", "trainingDays", "weighInFrequency"],
] as const;

const goalText: Record<Goal, string> = {
  gain: "To gain, you eat about 300 kcal more than you burn: enough to build muscle without much fat.",
  lose: "To lose, you eat about 400 kcal less than you burn: steady, without losing strength.",
  maintain: "To stay where you are, you eat about what you burn.",
};

/**
 * Onboarding in 3 steps: body stats → goal → your targets (with why).
 * The preview uses the same calculateTargets() as the server, from
 * packages/shared, so the numbers you see are the numbers saved.
 */
type CoachTargets = { kcal: number; proteinG: number; waterMl: number };

export function OnboardingFlow({
  initial,
  editing,
  coachTargets,
}: {
  initial?: Values;
  editing: boolean;
  /** Set when the coach chose the targets by hand: shown instead of the formula's. */
  coachTargets?: CoachTargets;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(initial ?? empty);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (key: keyof Values) => (event: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: event.target.value }));

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parsed = onboardingSchema.safeParse({ ...values, timezone });

  function next() {
    const fields = stepFields[step] ?? [];
    const found: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0]);
        if ((fields as readonly string[]).includes(field)) found[field] ??= issue.message;
      }
    }
    setErrors(found);
    if (Object.keys(found).length === 0) setStep((s) => s + 1);
  }

  async function save() {
    if (!parsed.success) return;
    setSaving(true);
    const response = await fetch("/api/v1/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    if (!response.ok) {
      setErrors({ form: "Couldn't save. Check your connection and try again." });
      setSaving(false);
      return;
    }
    router.replace("/today");
    router.refresh();
  }

  const error = (field: string) =>
    errors[field] ? <span className="mt-1 block text-sm font-medium text-red-400">{errors[field]}</span> : null;

  return (
    <>
      <div className="flex gap-2" aria-label={`Step ${step + 1} of 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-flame" : "bg-edge"}`} />
        ))}
      </div>

      {step === 0 && (
        <section className="mt-8 space-y-4">
          <h1 className="font-display text-3xl font-extrabold">{editing ? "Update your stats" : "About you"}</h1>
          <p className="text-soft">This sets your calories, protein and water. Only you and your coach see it.</p>
          <fieldset>
            <legend className="text-sm font-semibold">Body</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(["male", "female"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, sex: option }))}
                  aria-pressed={values.sex === option}
                  className={`min-h-12 rounded-xl border-2 font-semibold capitalize ${values.sex === option ? "border-flame text-chalk" : "border-edge text-soft"}`}
                >
                  {option}
                </button>
              ))}
            </div>
            {error("sex")}
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-semibold">
              Birth year
              <input value={values.birthYear} onChange={set("birthYear")} inputMode="numeric" placeholder="2005" className={inputClass} />
              {error("birthYear")}
            </label>
            <label className="block text-sm font-semibold">
              Height (cm)
              <input value={values.heightCm} onChange={set("heightCm")} inputMode="decimal" placeholder="175" className={inputClass} />
              {error("heightCm")}
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Weight today (kg), a close guess is fine
            <input value={values.weightKg} onChange={set("weightKg")} inputMode="decimal" placeholder="70.5" className={inputClass} />
            {error("weightKg")}
          </label>
          <button type="button" onClick={next} className={primaryButtonClass}>
            Next
          </button>
        </section>
      )}

      {step === 1 && (
        <section className="mt-8 space-y-4">
          <h1 className="font-display text-3xl font-extrabold">Your goal</h1>
          <label className="block text-sm font-semibold">
            Goal weight (kg)
            <input value={values.goalWeightKg} onChange={set("goalWeightKg")} inputMode="decimal" placeholder="80" className={inputClass} />
            {error("goalWeightKg")}
          </label>
          <label className="block text-sm font-semibold">
            Training days a week: <span className="text-flame">{values.trainingDays}</span>
            <input
              type="range"
              min={0}
              max={7}
              value={values.trainingDays}
              onChange={set("trainingDays")}
              className="mt-3 w-full accent-flame"
            />
          </label>
          <fieldset>
            <legend className="text-sm font-semibold">How often can you weigh yourself?</legend>
            <div className="mt-2 space-y-2">
              {frequencyOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, weighInFrequency: option.value }))}
                  aria-pressed={values.weighInFrequency === option.value}
                  className={`block w-full rounded-xl border-2 p-3 text-left ${values.weighInFrequency === option.value ? "border-flame" : "border-edge"}`}
                >
                  <span className="block font-semibold">{option.label}</span>
                  <span className="block text-sm text-soft">{option.hint}</span>
                </button>
              ))}
            </div>
            {error("weighInFrequency")}
          </fieldset>
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(0)} className="min-h-12 flex-1 rounded-full border-2 border-edge font-semibold">
              Back
            </button>
            <button type="button" onClick={next} className={`${primaryButtonClass} flex-[2]`}>
              See my targets
            </button>
          </div>
        </section>
      )}

      {step === 2 && parsed.success && (
        <TargetsStep data={parsed.data} coachTargets={coachTargets} saving={saving} onBack={() => setStep(1)} onSave={save} />
      )}
      {error("form")}
    </>
  );
}

function TargetsStep({
  data,
  coachTargets,
  saving,
  onBack,
  onSave,
}: {
  data: { sex: "male" | "female"; birthYear: number; heightCm: number; weightKg: number; goalWeightKg: number; trainingDays: number };

  coachTargets?: CoachTargets;
  saving: boolean;
  onBack: () => void;
  onSave: () => void;
}) {
  const formula = calculateTargets({ ...data, age: ageFrom(data.birthYear) });
  const t = coachTargets ? { ...formula, kcal: coachTargets.kcal, proteinG: coachTargets.proteinG, waterMl: coachTargets.waterMl } : formula;
  const rows = [
    {
      label: "Calories",
      value: `${t.kcal.toLocaleString("en-PH")} kcal`,
      why: coachTargets ? "Set by your coach." : `You burn about ${t.maintenanceKcal.toLocaleString("en-PH")} a day. ${goalText[t.goal]}`,
    },
    { label: "Protein", value: `${t.proteinG} g`, why: `About ${t.goal === "lose" ? "2.2" : "2"} g per kg of bodyweight, to build and keep muscle.` },
    { label: "Water", value: `${(t.waterMl / 1000).toFixed(1)} L`, why: "About 35 ml per kg. More on hot days and training days." },
  ];

  return (
    <section className="mt-8 space-y-4">
      <h1 className="font-display text-3xl font-extrabold">Your daily targets</h1>
      {coachTargets && (
        <p className="rounded-2xl bg-flame/10 p-3 text-sm text-flame">
          Simar set these targets for you, so they stay the same when you update your stats. Ask him if they should
          change.
        </p>
      )}
      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="rounded-3xl border border-edge bg-panel p-5">
            <p className="flex items-baseline justify-between">
              <span className="font-semibold">{row.label}</span>
              <span className="font-display text-2xl font-extrabold text-flame">{row.value}</span>
            </p>
            <p className="mt-2 text-sm text-soft">{row.why}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-soft">General fitness guidance, not medical advice. Your coach can adjust these with you.</p>
      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="min-h-12 flex-1 rounded-full border-2 border-edge font-semibold">
          Back
        </button>
        <button type="button" onClick={onSave} disabled={saving} className={`${primaryButtonClass} flex-[2]`}>
          {saving ? "Saving…" : "Save and start"}
        </button>
      </div>
    </section>
  );
}
