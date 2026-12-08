/**
 * Locks every table against Supabase's public Data API.
 * Row Level Security with no policies = nothing is reachable through
 * Supabase's own API. Our server connects as the table owner, so it still can.
 *
 * Run after every migration that adds tables:  pnpm db:secure
 * Safe to run any number of times.
 */
import { sql } from "drizzle-orm";
import { closeDb, getDb } from "@/db";

async function main() {
  const db = getDb();
  const rows = await db.execute<{ tablename: string }>(
    sql`select tablename from pg_tables where schemaname = 'public'`,
  );
  for (const { tablename } of rows) {
    await db.execute(sql.raw(`alter table "${tablename}" enable row level security`));
    console.log(`✓ ${tablename}`);
  }
  console.log("Row level security is on for every table.");
}

main()
  .catch((error) => {
    console.error("Failed:", error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
