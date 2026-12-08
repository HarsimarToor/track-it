"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { summariseSets } from "@track-it/shared";
import type { getWorkout } from "@/server/services/workout.service";

type Workout = NonNullable<Awaited<ReturnType<typeof getWorkout>>>;
type Group = Workout["exercises"][number];
type Exercise = { id: string; name: string; muscleGroup: string; mine: boolean };

const field =
  "min-h-12 w-full min-w-0 rounded-xl border-2 border-edge bg-night px-2 text-center text-lg outline-none focus:border-flame";

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * One training session: each exercise shows what you did last time, your
 * sets today (with a PR badge when you beat your best), and a quick
 * "add set" row pre-filled from your previous set.
 */
export function WorkoutSession({ workout }: { workout: Workout }) {
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  // Exercises picked but without a set yet (they only exist on this screen until then).
  const [added, setAdded] = useState<{ exerciseId: string; name: string }[]>([]);
  const [notes, setNotes] = useState(workout.notes ?? "");

  const inWorkout = new Set(workout.exercises.map((g) => g.exerciseId));
  const pending = added.filter((a) => !inWorkout.has(a.exerciseId));

  return (
    <>
      <div className="mt-6 space-y-4">
        {workout.exercises.map((group) => (
          <ExerciseCard key={group.exerciseId} workoutId={workout.id} group={group} onChange={() => router.refresh()} />
        ))}
        {pending.map((p) => (
          <ExerciseCard
            key={p.exerciseId}
            workoutId={workout.id}
            group={{ exerciseId: p.exerciseId, name: p.name, sets: [], lastTime: null }}
            onChange={() => router.refresh()}
          />
        ))}
      </div>

      {workout.exercises.length === 0 && pending.length === 0 && (
        <p className="mt-6 rounded-3xl border border-edge bg-panel p-5 text-soft">Add your first exercise to start logging sets.</p>
      )}

      <button
        type="button"
        onClick={() => setPicking(true)}
        className="mt-4 min-h-14 w-full rounded-full bg-flame text-lg font-bold text-flame-ink"
      >
        + Add exercise
      </button>

      <label className="mt-6 block text-sm font-semibold">
        Notes (how it felt, what to change)
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() =>
            fetch(`/api/v1/workouts/${workout.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ notes }),
            })
          }
          rows={3}
          maxLength={500}
          className="mt-1 block w-full rounded-xl border-2 border-edge bg-panel p-3 text-base outline-none focus:border-flame"
        />
      </label>

      <button
        type="button"
        onClick={async () => {
          if (!window.confirm("Delete this whole workout and all its sets?")) return;
          await fetch(`/api/v1/workouts/${workout.id}`, { method: "DELETE" });
          router.replace("/workouts");
          router.refresh();
        }}
        className="mt-6 min-h-11 w-full text-sm font-semibold text-red-400"
      >
        Delete workout
      </button>

      {picking && (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onPick={(exercise) => {
            setAdded((list) => [...list, { exerciseId: exercise.id, name: exercise.name }]);
            setPicking(false);
          }}
        />
      )}
    </>
  );
}

function ExerciseCard({ workoutId, group, onChange }: { workoutId: string; group: Group; onChange: () => void }) {
  const lastSet = group.sets.at(-1) ?? group.lastTime?.sets[0];
  const [reps, setReps] = useState(lastSet ? String(lastSet.reps) : "");
  const [kg, setKg] = useState(lastSet ? String(lastSet.weightKg) : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function addSet(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const response = await fetch(`/api/v1/workouts/${workoutId}/sets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId: group.exerciseId, reps, weightKg: kg || 0 }),
    }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const data = await response?.json().catch(() => ({}));
      setError(data?.errors?.reps ?? data?.errors?.weightKg ?? "Couldn't save the set.");
      return;
    }
    onChange();
  }

  async function removeSet(setId: string) {
    await fetch(`/api/v1/workouts/${workoutId}/sets/${setId}`, { method: "DELETE" });
    onChange();
  }

  return (
    <section className="rounded-3xl border border-edge bg-panel p-5">
      <p className="font-bold">{group.name}</p>
      <p className="text-sm text-soft">
        {group.lastTime
          ? `Last time (${shortDate(group.lastTime.date)}): ${summariseSets(group.lastTime.sets)}`
          : "First time logging this one."}
      </p>

      {group.sets.length > 0 && (
        <ol className="mt-3 divide-y divide-edge border-y border-edge">
          {group.sets.map((set, i) => (
            <li key={set.id} className="flex items-center gap-3 py-2">
              <span className="w-12 text-sm text-soft">Set {i + 1}</span>
              <span className="flex-1 font-semibold">
                {set.weightKg === 0 ? "Bodyweight" : `${set.weightKg} kg`} × {set.reps}
                {set.record && <span className="ml-2 rounded-full bg-kcal/20 px-2 py-0.5 text-xs font-bold text-kcal">PR</span>}
              </span>
              <button
                type="button"
                onClick={() => removeSet(set.id)}
                aria-label={`Remove set ${i + 1}`}
                className="flex size-9 items-center justify-center rounded-full text-lg text-soft hover:bg-night"
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={addSet} className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
        <label className="text-xs font-semibold text-soft">
          kg (0 = body)
          <input value={kg} onChange={(e) => setKg(e.target.value)} inputMode="decimal" className={field} />
        </label>
        <label className="text-xs font-semibold text-soft">
          Reps
          <input value={reps} onChange={(e) => setReps(e.target.value)} inputMode="numeric" required className={field} />
        </label>
        <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-flame px-4 font-semibold text-flame-ink disabled:opacity-60">
          {busy ? "…" : "+ Set"}
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </section>
  );
}

function ExercisePicker({ onClose, onPick }: { onClose: () => void; onPick: (exercise: Exercise) => void }) {
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/v1/exercises")
      .then((r) => (r.ok ? r.json() : { exercises: [] }))
      .then((data: { exercises: Exercise[] }) => setExercises(data.exercises))
      .catch(() => setExercises([]));
  }, []);

  const shown = (exercises ?? []).filter((e) => e.name.toLowerCase().includes(query.trim().toLowerCase()));
  const groups = [...new Set(shown.map((e) => e.muscleGroup))];

  async function createCustom() {
    const response = await fetch("/api/v1/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: query.trim() }),
    });
    if (response.ok) onPick((await response.json()).exercise);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pick an exercise"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-edge bg-panel px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-edge" />
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold">Add exercise</h2>
          <button type="button" onClick={onClose} className="min-h-10 px-2 text-sm font-semibold text-soft">
            Close
          </button>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search or type a new one"
          aria-label="Search exercises"
          className="mt-4 block min-h-12 w-full rounded-xl border-2 border-edge bg-night px-3 text-base outline-none focus:border-flame"
        />
        {exercises === null && <p className="py-4 text-sm text-soft">Loading…</p>}
        {groups.map((group) => (
          <div key={group} className="mt-4">
            <p className="text-xs font-bold tracking-wide text-soft uppercase">{group}</p>
            <ul className="divide-y divide-edge">
              {shown
                .filter((e) => e.muscleGroup === group)
                .map((exercise) => (
                  <li key={exercise.id}>
                    <button type="button" onClick={() => onPick(exercise)} className="flex min-h-12 w-full items-center text-left font-medium">
                      {exercise.name}
                      {exercise.mine && <span className="ml-2 text-xs text-flame">mine</span>}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {query.trim() && !shown.some((e) => e.name.toLowerCase() === query.trim().toLowerCase()) && (
          <button
            type="button"
            onClick={createCustom}
            className="mt-4 min-h-11 w-full rounded-full border-2 border-edge text-sm font-semibold"
          >
            + Add &quot;{query.trim()}&quot; as a new exercise
          </button>
        )}
      </div>
    </div>
  );
}
