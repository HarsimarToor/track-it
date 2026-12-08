/**
 * Creates your admin login. Run once:  pnpm admin:create
 * It asks for a password (at least 10 characters; a long phrase is best).
 * The email comes from ADMIN_EMAIL in apps/web/.env.local.
 *
 * Asking instead of passing the password on the command line keeps it out of
 * your terminal history.
 */
import { createInterface } from "node:readline/promises";
import { closeDb } from "@/db";
import { getAuth } from "@/lib/auth";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) throw new Error("Set ADMIN_EMAIL in apps/web/.env.local first.");

  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const password = await prompt.question(`Choose a password for ${email}: `);
  prompt.close();
  if (password.length < 10) throw new Error("Use at least 10 characters.");

  await getAuth().api.signUpEmail({ body: { email, password, name: "Simar" } });
  console.log(`✓ Admin created for ${email}. Sign in at /sign-in`);
}

main()
  .catch((error) => {
    console.error("Could not create the admin:", error?.message ?? error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
