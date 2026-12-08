import { and, asc, desc, eq, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { isPersonalRecord, type IsoDate } from "@track-it/shared";
import { getDb } from "@/db";
import { exercises, workoutSets, workouts } from "@/db/schema";
import { markActive } from "./activity.service";

/**
 * Workouts, sets and exercises. Every query is scoped to the member's own
 * userId; sets are reached only through the member's own workouts.
 */

export async function listExercises(userId: string) {
  return getDb()
    .select({ id: exercises.id, name: exercises.name, muscleGroup: exercises.muscleGroup, mine: sql<boolean>`${exercises.userId} is not null` })
    .from(exercises)
    .where(or(isNull(exercises.userId), eq(exercises.userId, userId)))
    .orderBy(asc(exercises.muscleGroup), asc(exercises.name));
}

export async function createExercise(userId: string, name: string, muscleGroup: string) {
  const [row] = await getDb().insert(exercises).values({ userId, name, muscleGroup }).returning();
  return row!;
}

/** Recent workouts with how many sets and which exercises. */
export async function listWorkouts(userId: string, limit = 30) {
  const db = getDb();
  const rows = await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId))
    .orderBy(desc(workouts.date), desc(workouts.createdAt))
    .limit(limit);
  if (rows.length === 0) return [];

  const sets = await db
    .select({ workoutId: workoutSets.workoutId, name: exercises.name })
    .from(workoutSets)
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .where(inArray(workoutSets.workoutId, rows.map((w) => w.id)));

  return rows.map((w) => {
    const mine = sets.filter((s) => s.workoutId === w.id);
    return { id: w.id, date: w.date, notes: w.notes, setCount: mine.length, exercises: [...new Set(mine.map((s) => s.name))] };
  });
}

/** Today's workout if there is one, otherwise a new one. */
export async function startWorkout(userId: string, date: IsoDate) {
  const db = getDb();
  const [existing] = await db
    .select({ id: workouts.id })
    .from(workouts)
    .where(and(eq(workouts.userId, userId), eq(workouts.date, date)))
    .orderBy(desc(workouts.createdAt))
    .limit(1);
  if (existing) return existing;
  const [created] = await db.insert(workouts).values({ userId, date }).returning({ id: workouts.id });
  return created!;
}

async function ownWorkout(userId: string, workoutId: string) {
  const [row] = await getDb()
    .select()
    .from(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)));
  return row ?? null;
}

/** All earlier sets of one exercise, before a given workout date (for "last time" and records). */
async function previousSets(userId: string, exerciseId: string, beforeDate: IsoDate) {
  return getDb()
    .select({ date: workouts.date, reps: workoutSets.reps, weightKg: workoutSets.weightKg, workoutId: workouts.id })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .where(and(eq(workouts.userId, userId), eq(workoutSets.exerciseId, exerciseId), lt(workouts.date, beforeDate)))
    .orderBy(desc(workouts.date), asc(workoutSets.setNo));
}

/** One workout, grouped by exercise, with last time's sets and which sets were records. */
export async function getWorkout(userId: string, workoutId: string) {
  const workout = await ownWorkout(userId, workoutId);
  if (!workout) return null;

  const rows = await getDb()
    .select({
      id: workoutSets.id,
      exerciseId: workoutSets.exerciseId,
      exerciseName: exercises.name,
      setNo: workoutSets.setNo,
      reps: workoutSets.reps,
      weightKg: workoutSets.weightKg,
    })
    .from(workoutSets)
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .where(eq(workoutSets.workoutId, workoutId))
    .orderBy(asc(workoutSets.createdAt));

  const order: string[] = [];
  for (const r of rows) if (!order.includes(r.exerciseId)) order.push(r.exerciseId);

  const groups = await Promise.all(
    order.map(async (exerciseId) => {
      const sets = rows.filter((r) => r.exerciseId === exerciseId);
      const history = (await previousSets(userId, exerciseId, workout.date)).map((s) => ({
        ...s,
        weightKg: Number(s.weightKg),
      }));
      const lastDate = history[0]?.date ?? null;
      const lastTime = lastDate ? history.filter((s) => s.date === lastDate) : [];

      const seen = [...history];
      const withRecords = sets.map((s) => {
        const set = { reps: s.reps, weightKg: Number(s.weightKg) };
        const record = isPersonalRecord(set, seen);
        seen.push({ ...set, date: workout.date, workoutId });
        return { id: s.id, setNo: s.setNo, ...set, record };
      });

      return {
        exerciseId,
        name: sets[0]!.exerciseName,
        sets: withRecords,
        lastTime: lastDate ? { date: lastDate, sets: lastTime.map((s) => ({ reps: s.reps, weightKg: s.weightKg })) } : null,
      };
    }),
  );

  return { id: workout.id, date: workout.date, notes: workout.notes, exercises: groups };
}

/** Adds a set. null = not your workout. */
export async function addSet(userId: string, workoutId: string, input: { exerciseId: string; reps: number; weightKg: number }) {
  const workout = await ownWorkout(userId, workoutId);
  if (!workout) return null;
  const db = getDb();

  const [visible] = await db
    .select({ id: exercises.id })
    .from(exercises)
    .where(and(eq(exercises.id, input.exerciseId), or(isNull(exercises.userId), eq(exercises.userId, userId))));
  if (!visible) return null;

  return db.transaction(async (tx) => {
    const [{ n }] = (await tx
      .select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(workoutSets)
      .where(and(eq(workoutSets.workoutId, workoutId), eq(workoutSets.exerciseId, input.exerciseId)))) as [{ n: number }];
    const [set] = await tx
      .insert(workoutSets)
      .values({ workoutId, exerciseId: input.exerciseId, setNo: n + 1, reps: input.reps, weightKg: String(input.weightKg) })
      .returning({ id: workoutSets.id });
    await markActive(tx, userId, workout.date);
    return set!;
  });
}

export async function deleteSet(userId: string, workoutId: string, setId: string) {
  if (!(await ownWorkout(userId, workoutId))) return false;
  const deleted = await getDb()
    .delete(workoutSets)
    .where(and(eq(workoutSets.id, setId), eq(workoutSets.workoutId, workoutId)))
    .returning({ id: workoutSets.id });
  return deleted.length > 0;
}

export async function saveNotes(userId: string, workoutId: string, notes: string) {
  const updated = await getDb()
    .update(workouts)
    .set({ notes: notes || null })
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning({ id: workouts.id });
  return updated.length > 0;
}

export async function deleteWorkout(userId: string, workoutId: string) {
  const deleted = await getDb()
    .delete(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning({ id: workouts.id });
  return deleted.length > 0;
}
