import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";

/** Everyone with a login, newest first. Phase 1B adds their memberships. */
export async function listAccounts() {
  return getDb()
    .select({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt })
    .from(user)
    .orderBy(desc(user.createdAt));
}
