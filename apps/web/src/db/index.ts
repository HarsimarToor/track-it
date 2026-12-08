import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * The database connection, created the first time it's needed.
 *
 * Why lazy: `next build` loads every route file. If we connected at import
 * time, a missing DATABASE_URL would crash the build even for pages that
 * never touch the database.
 */
type Db = ReturnType<typeof drizzle<typeof schema>>;

// In development, Next.js reloads files on every save. Keeping the client on
// globalThis stops each reload from opening a new set of connections.
const globalForDb = globalThis as unknown as { pgClient?: postgres.Sql; db?: Db };

export function getDb(): Db {
  if (globalForDb.db) return globalForDb.db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.",
    );
  }

  // prepare: false is required by Supabase's transaction pooler (port 6543).
  const client = globalForDb.pgClient ?? postgres(url, { prepare: false, max: 5 });
  const db = drizzle(client, { schema });

  globalForDb.pgClient = client;
  globalForDb.db = db;
  return db;
}

/** Closes the connection. Only scripts need this (the seed script). */
export async function closeDb() {
  await globalForDb.pgClient?.end();
  globalForDb.pgClient = undefined;
  globalForDb.db = undefined;
}
