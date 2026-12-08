import { and, desc, eq, gte } from "drizzle-orm";
import {
  DEFAULT_TIMEZONE,
  extendedEndsAt,
  hasAccess,
  localDate,
  membershipStatus,
  type MembershipPlan,
  type MembershipStatus,
} from "@track-it/shared";
import { getDb } from "@/db";
import { dailyActivity, memberships, payments, user } from "@/db/schema";
import { isAdminEmail } from "@/lib/auth";

/** Memberships: who has access until when, and the payments behind it. */

export type MembershipRow = typeof memberships.$inferSelect;

export async function getMembership(userId: string): Promise<MembershipRow | null> {
  const [row] = await getDb().select().from(memberships).where(eq(memberships.userId, userId));
  return row ?? null;
}

/** A member with no membership row (shouldn't happen) is treated as expired: no access. */
export function statusOf(membership: MembershipRow | null, now = new Date()): MembershipStatus {
  return membership ? membershipStatus(membership, now) : "expired";
}

/** Everyone with a login, with their membership status. You (the admin) are marked. */
export async function listMembers(now = new Date()) {
  const rows = await getDb()
    .select({ user, membership: memberships })
    .from(user)
    .leftJoin(memberships, eq(memberships.userId, user.id))
    .orderBy(desc(user.createdAt));

  return rows.map(({ user: u, membership }) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    joinedAt: u.createdAt,
    isAdmin: isAdminEmail(u.email),
    plan: membership?.plan ?? null,
    endsAt: membership?.endsAt ?? null,
    status: isAdminEmail(u.email) ? ("active" as const) : statusOf(membership, now),
  }));
}

export async function getMemberDetail(userId: string) {
  const db = getDb();
  const [found] = await db.select().from(user).where(eq(user.id, userId));
  if (!found) return null;
  const [membership, history] = await Promise.all([
    getMembership(userId),
    db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.paidAt)),
  ]);
  return {
    user: found,
    isAdmin: isAdminEmail(found.email),
    membership,
    status: statusOf(membership),
    payments: history,
  };
}

/**
 * You received a payment: save it and add 30 days to their membership
 * (from today or from their current end date, whichever is later).
 * Also turns a revoked membership back on.
 */
export async function recordPayment(
  userId: string,
  payment: { amountPhp: number; method: string; reference: string | null },
  now = new Date(),
) {
  const db = getDb();
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(memberships).where(eq(memberships.userId, userId));
    // A free member with no end date who pays starts a normal paid month from today.
    const endsAt = extendedEndsAt(current?.plan === "paid" ? current.endsAt : null, now);

    await tx.insert(payments).values({ userId, ...payment, paidAt: now });
    await tx
      .insert(memberships)
      .values({ userId, plan: "paid", startsAt: now, endsAt })
      .onConflictDoUpdate({
        target: memberships.userId,
        set: { plan: "paid", endsAt, cancelledAt: null, updatedAt: now },
      });
  });
}

/** Free access, forever (until = null) or until a date. */
export async function makeFree(userId: string, until: Date | null, now = new Date()) {
  await getDb()
    .insert(memberships)
    .values({ userId, plan: "free", startsAt: now, endsAt: until })
    .onConflictDoUpdate({
      target: memberships.userId,
      set: { plan: "free", endsAt: until, cancelledAt: null, updatedAt: now },
    });
}

/** Revoke takes effect on their very next request: every screen and API call checks it. */
export async function setRevoked(userId: string, revoked: boolean, now = new Date()) {
  await getDb()
    .update(memberships)
    .set({ cancelledAt: revoked ? now : null, updatedAt: now })
    .where(eq(memberships.userId, userId));
}

/** Numbers for the admin overview. */
export async function getOverview(now = new Date()) {
  const everyone = await listMembers(now);
  const members = everyone.filter((m) => !m.isAdmin);
  const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  // First moment of this month in Manila (UTC+8, no daylight saving).
  const manilaNow = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const monthStart = new Date(Date.UTC(manilaNow.getUTCFullYear(), manilaNow.getUTCMonth(), 1) - 8 * 60 * 60 * 1000);

  const [thisMonth, activeToday] = await Promise.all([
    getDb().select({ amountPhp: payments.amountPhp }).from(payments).where(and(gte(payments.paidAt, monthStart))),
    // Members who logged anything today (Manila date; members' own dates are close enough here).
    getDb()
      .select({ userId: dailyActivity.userId })
      .from(dailyActivity)
      .where(eq(dailyActivity.date, localDate(now, DEFAULT_TIMEZONE))),
  ]);
  const adminIds = new Set(everyone.filter((m) => m.isAdmin).map((m) => m.id));

  return {
    members,
    activePaid: members.filter((m) => m.plan === "paid" && hasAccess(m.status)).length,
    activeFree: members.filter((m) => m.plan === "free" && hasAccess(m.status)).length,
    expiringSoon: members.filter(
      (m) => m.status === "active" && m.endsAt !== null && m.endsAt <= weekAhead,
    ),
    revenueThisMonth: thisMonth.reduce((sum, p) => sum + p.amountPhp, 0),
    activeToday: activeToday.filter((a) => !adminIds.has(a.userId)).length,
  };
}

export type { MembershipPlan };
