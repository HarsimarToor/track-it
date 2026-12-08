import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkoutSession } from "@/components/workouts/workout-session";
import { requireMember } from "@/lib/session";
import { getWorkout } from "@/server/services/workout.service";

export const metadata: Metadata = { title: "Workout" };

export default async function WorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireMember();
  const { id } = await params;
  const workout = /^[0-9a-f-]{36}$/.test(id) ? await getWorkout(user.id, id) : null;
  if (!workout) notFound();

  const heading = new Intl.DateTimeFormat("en-PH", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${workout.date}T00:00:00Z`),
  );

  return (
    <>
      <Link href="/workouts" className="text-sm font-semibold text-soft">
        ← Workouts
      </Link>
      <h1 className="font-display mt-2 text-3xl font-extrabold">{heading}</h1>
      <WorkoutSession workout={workout} />
    </>
  );
}
