import type { Metadata } from "next";
import Link from "next/link";
import { addDays, LIMITS } from "@track-it/shared";
import { StartWorkoutButton } from "@/components/workouts/start-workout-button";
import { requireMember } from "@/lib/session";
import { getProfile, todayFor } from "@/server/services/tracking.service";
import { listWorkouts } from "@/server/services/workout.service";

export const metadata: Metadata = { title: "Workouts" };

const label = (iso: string) =>
  new Intl.DateTimeFormat("en-PH", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

const dayLabel = (iso: string, today: string) => (iso === addDays(today, -1) ? "Yesterday" : label(iso));

export default async function WorkoutsPage() {
  const { user } = await requireMember();
  const [profile, workouts] = await Promise.all([getProfile(user.id), listWorkouts(user.id)]);
  const today = todayFor(profile);
  const hasToday = workouts.some((w) => w.date === today);

  return (
    <>
      <h1 className="font-display text-3xl font-extrabold">Workouts</h1>
      <StartWorkoutButton label={hasToday ? "Continue today's workout" : "+ Start today's workout"} />

      {/* Forgot to log a session? Pick the day (up to 7 days back). */}
      <details className="mt-3 rounded-2xl border border-edge bg-panel px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-soft">Log a workout for an earlier day</summary>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {Array.from({ length: LIMITS.logBackDays }, (_, i) => addDays(today, -(i + 1))).map((d) => (
            <StartWorkoutButton
              key={d}
              date={d}
              label={dayLabel(d, today)}
              className="min-h-11 rounded-xl border-2 border-edge text-sm font-semibold disabled:opacity-60"
            />
          ))}
        </div>
      </details>

      {workouts.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-edge bg-panel p-5 text-soft">
          Your sessions show up here, with what you lifted last time so you know what to beat.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {workouts.map((w) => (
            <li key={w.id}>
              <Link href={`/workouts/${w.id}`} className="block rounded-3xl border border-edge bg-panel p-5">
                <p className="flex justify-between">
                  <span className="font-bold">{w.date === today ? "Today" : label(w.date)}</span>
                  <span className="text-sm text-soft">
                    {w.setCount} {w.setCount === 1 ? "set" : "sets"}
                  </span>
                </p>
                <p className="mt-1 truncate text-sm text-soft">{w.exercises.join(" · ") || "No sets yet"}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
