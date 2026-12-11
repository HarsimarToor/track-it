import { and, desc, eq } from "drizzle-orm";
import { addDays, ageFrom, calculateTargets } from "@track-it/shared";
import { getDb } from "@/db";
import { coachNotes, profiles, weighIns } from "@/db/schema";
import { getDailyTotals, getStreak } from "./progress.service";
import { getProfile, todayFor } from "./tracking.service";
import { listWorkouts } from "./workout.service";

/**
 * Your coach view of one member (admin only): their targets, the last
 * 14 days at a glance, recent workouts, and your private notes.
 * Members agreed to this when they joined.
 */
export async function getCoachView(memberId: string) {
  const profile = await getProfile(memberId);
  if (!profile) return null;
  const today = todayFor(profile);
  const [days, streak, workouts, notes] = await Promise.all([
    getDailyTotals(memberId, addDays(today, -13), today),
    getStreak(memberId, today),
    listWorkouts(memberId, 5),
    listNotes(memberId),
  ]);
  return { profile, today, days: days.reverse(), streak, workouts, notes };
}

export async function listNotes(memberId: string) {
  return getDb().select().from(coachNotes).where(eq(coachNotes.memberId, memberId)).orderBy(desc(coachNotes.createdAt));
}

export async function addNote(memberId: string, body: string) {
  await getDb().insert(coachNotes).values({ memberId, body });
}

export async function deleteNote(memberId: string, noteId: string) {
  await getDb().delete(coachNotes).where(and(eq(coachNotes.id, noteId), eq(coachNotes.memberId, memberId)));
}

/** The coach sets targets by hand. They stay until the coach switches back to the formula. */
export async function setTargets(memberId: string, targets: { kcal: number; proteinG: number; waterMl: number }) {
  await getDb()
    .update(profiles)
    .set({
      kcalTarget: targets.kcal,
      proteinTargetG: targets.proteinG,
      waterGoalMl: targets.waterMl,
      targetsByCoach: true,
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, memberId));
}

/** Back to the formula, worked out from their stats and their latest weigh-in. */
export async function resetToFormulaTargets(memberId: string) {
  const profile = await getProfile(memberId);
  if (!profile) return;
  const latest = await getLatestWeight(memberId);
  const targets = calculateTargets({
    sex: profile.sex,
    age: ageFrom(profile.birthYear),
    heightCm: Number(profile.heightCm),
    weightKg: latest ?? Number(profile.goalWeightKg),
    goalWeightKg: Number(profile.goalWeightKg),
    trainingDays: profile.trainingDays,
  });
  await getDb()
    .update(profiles)
    .set({
      kcalTarget: targets.kcal,
      proteinTargetG: targets.proteinG,
      waterGoalMl: targets.waterMl,
      targetsByCoach: false,
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, memberId));
}

async function getLatestWeight(memberId: string) {
  const [row] = await getDb()
    .select({ weightKg: weighIns.weightKg })
    .from(weighIns)
    .where(eq(weighIns.userId, memberId))
    .orderBy(desc(weighIns.date))
    .limit(1);
  return row ? Number(row.weightKg) : null;
}
