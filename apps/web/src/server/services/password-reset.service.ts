import { and, eq, gt, isNull } from "drizzle-orm";
import type { ResetPasswordInput } from "@track-it/shared";
import { getDb } from "@/db";
import { account, passwordResets, session, user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { appUrl, hashToken, newToken } from "@/lib/tokens";

/**
 * Password resets without email: a member messages you, you make a link in
 * the admin, they open it and choose a new password. Valid 24 hours, once.
 */

const RESET_HOURS = 24;

export async function createResetLink(userId: string, now = new Date()) {
  const db = getDb();
  // Older unused links for this member stop working.
  await db
    .update(passwordResets)
    .set({ usedAt: now })
    .where(and(eq(passwordResets.userId, userId), isNull(passwordResets.usedAt)));

  const { token, hash } = newToken();
  await db.insert(passwordResets).values({
    userId,
    tokenHash: hash,
    expiresAt: new Date(now.getTime() + RESET_HOURS * 60 * 60 * 1000),
  });
  return { link: appUrl(`/reset/${token}`), expiresInHours: RESET_HOURS };
}

export async function findValidReset(token: string, now = new Date()) {
  const [row] = await getDb()
    .select({ id: passwordResets.id, userId: passwordResets.userId, email: user.email })
    .from(passwordResets)
    .innerJoin(user, eq(user.id, passwordResets.userId))
    .where(
      and(
        eq(passwordResets.tokenHash, hashToken(token)),
        isNull(passwordResets.usedAt),
        gt(passwordResets.expiresAt, now),
      ),
    );
  return row ?? null;
}

/**
 * Saves the new password (hashed by Better Auth's own hasher, so sign-in
 * keeps working) and signs the member out on every device.
 */
export async function resetPassword(input: ResetPasswordInput, now = new Date()) {
  const reset = await findValidReset(input.token, now);
  if (!reset) return false;

  const passwordHash = await (await getAuth().$context).password.hash(input.password);

  await getDb().transaction(async (tx) => {
    await tx
      .update(account)
      .set({ password: passwordHash, updatedAt: now })
      .where(and(eq(account.userId, reset.userId), eq(account.providerId, "credential")));
    await tx.update(passwordResets).set({ usedAt: now }).where(eq(passwordResets.id, reset.id));
    await tx.delete(session).where(eq(session.userId, reset.userId));
  });
  return true;
}
