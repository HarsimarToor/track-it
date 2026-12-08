import { and, count, eq, gt } from "drizzle-orm";
import { LIMITS } from "@track-it/shared";
import { getDb } from "@/db";
import { scans } from "@/db/schema";

/**
 * Scan limits, so one member can't burn through the Gemini budget:
 * 20 a day and 5 a minute per member. Counted in our own database
 * (no extra service needed).
 */
export async function claimScan(userId: string, now = new Date()) {
  const db = getDb();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const minuteAgo = new Date(now.getTime() - 60 * 1000);

  const [[day], [minute]] = await Promise.all([
    db.select({ n: count() }).from(scans).where(and(eq(scans.userId, userId), gt(scans.createdAt, dayAgo))),
    db.select({ n: count() }).from(scans).where(and(eq(scans.userId, userId), gt(scans.createdAt, minuteAgo))),
  ]);

  if ((day?.n ?? 0) >= LIMITS.scansPerDay) {
    return { ok: false as const, error: `You've used today's ${LIMITS.scansPerDay} scans. Add it by hand, or scan tomorrow.` };
  }
  if ((minute?.n ?? 0) >= LIMITS.scansPerMinute) {
    return { ok: false as const, error: "Slow down a little: try again in a minute." };
  }

  await db.insert(scans).values({ userId, createdAt: now });
  return { ok: true as const, remainingToday: LIMITS.scansPerDay - (day?.n ?? 0) - 1 };
}
