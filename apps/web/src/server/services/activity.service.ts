import type { IsoDate } from "@track-it/shared";
import { getDb } from "@/db";
import { dailyActivity } from "@/db/schema";

export type Db = ReturnType<typeof getDb>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * A day counts towards the streak once anything is logged on it.
 * Called inside the same transaction as the log itself.
 */
export async function markActive(tx: Db | Tx, userId: string, date: IsoDate) {
  await tx.insert(dailyActivity).values({ userId, date }).onConflictDoNothing();
}
