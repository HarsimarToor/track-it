import { and, asc, desc, eq, gte, lte, sum } from "drizzle-orm";
import { cache } from "react";
import {
  addDays,
  ageFrom,
  daysUntilNextWeighIn,
  calculateStreak,
  calculateTargets,
  DEFAULT_TIMEZONE,
  goalFrom,
  isValidTimeZone,
  localDate,
  weighInDue,
  weightTrend,
  type IsoDate,
  type OnboardingInput,
} from "@track-it/shared";
import { getDb } from "@/db";
import { dailyActivity, profiles, waterLogs, weighIns } from "@/db/schema";
import { markActive, type Db, type Tx } from "./activity.service";
import { listFoodLogs } from "./food.service";

/**
 * Profile, water, weight and streak for one member.
 * Every query is filtered by the member's own userId (from the session,
 * never from the request), so nobody can read or change someone else's logs.
 */


export type Profile = typeof profiles.$inferSelect;

/** `cache`: asked by the layout and the page while drawing one screen, read once. */
export const getProfile = cache(async (userId: string): Promise<Profile | null> => {
  const [row] = await getDb().select().from(profiles).where(eq(profiles.userId, userId));
  return row ?? null;
});

/** "Today" for this member, in their own timezone. */
export function todayFor(profile: Pick<Profile, "timezone"> | null, now = new Date()): IsoDate {
  return localDate(now, profile?.timezone ?? DEFAULT_TIMEZONE);
}


/**
 * Onboarding (and later edits): saves body stats, works out targets on the
 * server (never trusting numbers from the browser), and logs today's weight.
 */
export async function saveProfile(userId: string, input: OnboardingInput, now = new Date()) {
  const timezone = isValidTimeZone(input.timezone) ? input.timezone : DEFAULT_TIMEZONE;
  const targets = calculateTargets({
    sex: input.sex,
    age: ageFrom(input.birthYear, now),
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    goalWeightKg: input.goalWeightKg,
    trainingDays: input.trainingDays,
  });
  const values = {
    sex: input.sex,
    birthYear: input.birthYear,
    heightCm: String(input.heightCm),
    goalWeightKg: String(input.goalWeightKg),
    trainingDays: input.trainingDays,
    weighInFrequency: input.weighInFrequency,
    kcalTarget: targets.kcal,
    proteinTargetG: targets.proteinG,
    waterGoalMl: targets.waterMl,
    timezone,
    updatedAt: now,
  };
  const today = localDate(now, timezone);

  // If the coach set the targets by hand, new stats don't overwrite them.
  const existing = await getProfile(userId);
  const keepCoachTargets = existing?.targetsByCoach === true;
  const update =
    keepCoachTargets && existing
      ? {
          ...values,
          kcalTarget: existing.kcalTarget,
          proteinTargetG: existing.proteinTargetG,
          waterGoalMl: existing.waterGoalMl,
        }
      : values;

  await getDb().transaction(async (tx) => {
    await tx
      .insert(profiles)
      .values({ userId, ...values })
      .onConflictDoUpdate({ target: profiles.userId, set: update });
    await saveWeighIn(tx, userId, today, input.weightKg);
  });
  return keepCoachTargets && existing
    ? { ...targets, kcal: existing.kcalTarget, proteinG: existing.proteinTargetG, waterMl: existing.waterGoalMl }
    : targets;
}

async function saveWeighIn(tx: Db | Tx, userId: string, date: IsoDate, weightKg: number) {
  await tx
    .insert(weighIns)
    .values({ userId, date, weightKg: String(weightKg) })
    .onConflictDoUpdate({ target: [weighIns.userId, weighIns.date], set: { weightKg: String(weightKg) } });
  await markActive(tx, userId, date);
}

export async function logWeight(userId: string, date: IsoDate, weightKg: number) {
  await getDb().transaction((tx) => saveWeighIn(tx, userId, date, weightKg));
}

export async function addWater(userId: string, date: IsoDate, amountMl: number) {
  return getDb().transaction(async (tx) => {
    const [row] = await tx.insert(waterLogs).values({ userId, date, amountMl }).returning({ id: waterLogs.id });
    await markActive(tx, userId, date);
    return row;
  });
}

/** Returns false if the log isn't this member's (or doesn't exist). */
export async function deleteWater(userId: string, id: string) {
  const deleted = await getDb()
    .delete(waterLogs)
    .where(and(eq(waterLogs.id, id), eq(waterLogs.userId, userId)))
    .returning({ id: waterLogs.id });
  return deleted.length > 0;
}

/** Everything the Today screen needs for one date, in one go. */
export async function getDay(userId: string, profile: Profile, date: IsoDate) {
  const db = getDb();
  const [water, waterTotal, recentWeights, activeDays, [lastWeighIn], food, yesterdayFood] = await Promise.all([
    db
      .select({ id: waterLogs.id, amountMl: waterLogs.amountMl, createdAt: waterLogs.createdAt })
      .from(waterLogs)
      .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date)))
      .orderBy(desc(waterLogs.createdAt)),
    db
      .select({ total: sum(waterLogs.amountMl).mapWith(Number) })
      .from(waterLogs)
      .where(and(eq(waterLogs.userId, userId), eq(waterLogs.date, date))),
    db
      .select({ date: weighIns.date, weightKg: weighIns.weightKg })
      .from(weighIns)
      .where(and(eq(weighIns.userId, userId), gte(weighIns.date, addDays(date, -13)), lte(weighIns.date, date)))
      .orderBy(asc(weighIns.date)),
    db
      .select({ date: dailyActivity.date })
      .from(dailyActivity)
      .where(and(eq(dailyActivity.userId, userId), gte(dailyActivity.date, addDays(date, -400))))
      .orderBy(asc(dailyActivity.date)),
    // The latest weigh-in on or before this date, however long ago (weekly weighers).
    db
      .select({ date: weighIns.date, weightKg: weighIns.weightKg })
      .from(weighIns)
      .where(and(eq(weighIns.userId, userId), lte(weighIns.date, date)))
      .orderBy(desc(weighIns.date))
      .limit(1),
    listFoodLogs(userId, date),
    listFoodLogs(userId, addDays(date, -1)),
  ]);

  const weights = recentWeights.map((w) => ({ date: w.date, weightKg: Number(w.weightKg) }));
  const todayWeight = weights.find((w) => w.date === date)?.weightKg ?? null;
  const trend = weightTrend(weights, date);
  const last = lastWeighIn ? { date: lastWeighIn.date, weightKg: Number(lastWeighIn.weightKg) } : null;
  const latest = last?.weightKg ?? null;
  const frequency = profile.weighInFrequency;

  return {
    date,
    targets: { kcal: profile.kcalTarget, proteinG: profile.proteinTargetG, waterMl: profile.waterGoalMl },
    goal: goalFrom(trend.average ?? latest ?? Number(profile.goalWeightKg), Number(profile.goalWeightKg)),
    goalWeightKg: Number(profile.goalWeightKg),
    food: { ...food, yesterdayCount: yesterdayFood.entries.length },
    water: { totalMl: waterTotal[0]?.total ?? 0, entries: water },
    weight: {
      frequency,
      today: todayWeight,
      last,
      due: weighInDue(frequency, last?.date ?? null, date),
      daysUntilNext: frequency === "weekly" && last ? daysUntilNextWeighIn(last.date, date) : null,
      average: trend.average,
      weeklyChange: trend.weeklyChange,
    },
    // The streak is always counted up to the real today, even when viewing a past day.
    streak: calculateStreak(
      activeDays.map((d) => d.date),
      todayFor(profile),
    ),
  };
}

export type Day = Awaited<ReturnType<typeof getDay>>;
