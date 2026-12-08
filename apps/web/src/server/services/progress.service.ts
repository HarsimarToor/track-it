import { and, asc, desc, eq, gte, lte, sql } from "drizzle-orm";
import { addDays, calculateStreak, estimatedOneRepMax, type IsoDate } from "@track-it/shared";
import { getDb } from "@/db";
import { dailyActivity, exercises, foodLogs, waterLogs, weighIns, workoutSets, workouts } from "@/db/schema";

/**
 * Numbers for the Progress screen, the share card and your coach view.
 * Everything is grouped per day in the database (one query per kind of log),
 * then shaped here.
 */

/** Every date from `from` to `to`, inclusive. */
function datesBetween(from: IsoDate, to: IsoDate) {
  const out: IsoDate[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

export async function getWeightHistory(userId: string, from: IsoDate, to: IsoDate) {
  const rows = await getDb()
    .select({ date: weighIns.date, weightKg: weighIns.weightKg })
    .from(weighIns)
    .where(and(eq(weighIns.userId, userId), gte(weighIns.date, addDays(from, -6)), lte(weighIns.date, to)))
    .orderBy(asc(weighIns.date));
  const all = rows.map((r) => ({ date: r.date, weightKg: Number(r.weightKg) }));

  // Each point gets the average of its own 7-day window (smooths out water and salt).
  return all
    .filter((p) => p.date >= from)
    .map((p) => {
      const window = all.filter((q) => q.date <= p.date && q.date >= addDays(p.date, -6));
      return { ...p, average: window.reduce((s, q) => s + q.weightKg, 0) / window.length };
    });
}

export async function getFirstWeight(userId: string) {
  const [row] = await getDb()
    .select({ date: weighIns.date, weightKg: weighIns.weightKg })
    .from(weighIns)
    .where(eq(weighIns.userId, userId))
    .orderBy(asc(weighIns.date))
    .limit(1);
  return row ? { date: row.date, weightKg: Number(row.weightKg) } : null;
}

/** Calories, protein, water, weight and sets for each day in a range (0 / null when nothing logged). */
export async function getDailyTotals(userId: string, from: IsoDate, to: IsoDate) {
  const db = getDb();
  const [food, water, weights, sets] = await Promise.all([
    db
      .select({
        date: foodLogs.date,
        kcal: sql<number>`sum(${foodLogs.kcal})`.mapWith(Number),
        proteinG: sql<number>`sum(${foodLogs.proteinG})`.mapWith(Number),
      })
      .from(foodLogs)
      .where(and(eq(foodLogs.userId, userId), gte(foodLogs.date, from), lte(foodLogs.date, to)))
      .groupBy(foodLogs.date),
    db
      .select({ date: waterLogs.date, ml: sql<number>`sum(${waterLogs.amountMl})`.mapWith(Number) })
      .from(waterLogs)
      .where(and(eq(waterLogs.userId, userId), gte(waterLogs.date, from), lte(waterLogs.date, to)))
      .groupBy(waterLogs.date),
    db
      .select({ date: weighIns.date, weightKg: weighIns.weightKg })
      .from(weighIns)
      .where(and(eq(weighIns.userId, userId), gte(weighIns.date, from), lte(weighIns.date, to))),
    db
      .select({ date: workouts.date, sets: sql<number>`count(${workoutSets.id})`.mapWith(Number) })
      .from(workouts)
      .innerJoin(workoutSets, eq(workoutSets.workoutId, workouts.id))
      .where(and(eq(workouts.userId, userId), gte(workouts.date, from), lte(workouts.date, to)))
      .groupBy(workouts.date),
  ]);

  return datesBetween(from, to).map((date) => {
    const f = food.find((r) => r.date === date);
    const w = weights.find((r) => r.date === date);
    return {
      date,
      kcal: Math.round(f?.kcal ?? 0),
      proteinG: Math.round(f?.proteinG ?? 0),
      waterMl: water.find((r) => r.date === date)?.ml ?? 0,
      weightKg: w ? Number(w.weightKg) : null,
      sets: sets.find((r) => r.date === date)?.sets ?? 0,
    };
  });
}

/** The member's 3 most-trained lifts and their best estimated 1-rep max per session. */
export async function getLiftTrends(userId: string, from: IsoDate, to: IsoDate) {
  const rows = await getDb()
    .select({
      exerciseId: workoutSets.exerciseId,
      name: exercises.name,
      date: workouts.date,
      reps: workoutSets.reps,
      weightKg: workoutSets.weightKg,
    })
    .from(workoutSets)
    .innerJoin(workouts, eq(workouts.id, workoutSets.workoutId))
    .innerJoin(exercises, eq(exercises.id, workoutSets.exerciseId))
    .where(and(eq(workouts.userId, userId), gte(workouts.date, from), lte(workouts.date, to)))
    .orderBy(asc(workouts.date));

  const counts = new Map<string, { name: string; n: number }>();
  for (const r of rows) {
    if (Number(r.weightKg) <= 0) continue; // bodyweight sets have no load to chart
    const c = counts.get(r.exerciseId) ?? { name: r.name, n: 0 };
    counts.set(r.exerciseId, { ...c, n: c.n + 1 });
  }
  const top = [...counts.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 3);

  return top.map(([exerciseId, { name }]) => {
    const best = new Map<IsoDate, number>();
    for (const r of rows.filter((x) => x.exerciseId === exerciseId)) {
      const e1rm = estimatedOneRepMax({ reps: r.reps, weightKg: Number(r.weightKg) });
      best.set(r.date, Math.max(best.get(r.date) ?? 0, e1rm));
    }
    return { exerciseId, name, points: [...best.entries()].map(([date, value]) => ({ date, value })) };
  });
}

export async function getStreak(userId: string, today: IsoDate) {
  const rows = await getDb()
    .select({ date: dailyActivity.date })
    .from(dailyActivity)
    .where(eq(dailyActivity.userId, userId))
    .orderBy(desc(dailyActivity.date))
    .limit(1000);
  return { ...calculateStreak(rows.map((r) => r.date), today), totalDays: rows.length };
}
