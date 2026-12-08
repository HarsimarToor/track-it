import { defineConfig } from "drizzle-kit";

// drizzle-kit runs outside Next.js, so it doesn't read .env.local by itself.
// Node 20.12+ can load it directly (no extra package needed).
try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local (e.g. on Vercel): the variables come from the environment.
}

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error("Set DIRECT_URL (or DATABASE_URL) in .env.local");

/**
 * Drizzle Kit compares src/db/schema with the real database and writes
 * SQL migration files into ./drizzle.
 *
 * Migrations use DIRECT_URL (Supabase session pooler, port 5432), which
 * allows everything a migration needs. The app uses DATABASE_URL
 * (transaction pooler, port 6543), which is built for many short requests.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
