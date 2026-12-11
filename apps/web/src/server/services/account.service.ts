import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { isAdminEmail } from "@/lib/auth";

/**
 * Deletes an account and everything in it: profile, logs, workouts,
 * memberships, payments, notes and sessions all go with the user row
 * (every table points to it with "on delete cascade").
 * The admin account can never be deleted here. Returns false if not allowed.
 */
export async function deleteAccount(userId: string) {
  const db = getDb();
  const [found] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId));
  if (!found || isAdminEmail(found.email)) return false;
  await db.delete(user).where(eq(user.id, userId));
  return true;
}
