import { and, desc, eq } from "drizzle-orm";
import { addDays } from "@track-it/shared";
import { getDb } from "@/db";
import { coachNotes } from "@/db/schema";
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
