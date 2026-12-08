import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { account, session, user, verification } from "@/db/schema";

/** The admin is whoever owns ADMIN_EMAIL. Nobody can make themselves admin. */
export function isAdminEmail(email: string) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail) && email.toLowerCase() === adminEmail;
}

/**
 * Better Auth: email + password, sessions stored in our database, an
 * HttpOnly cookie in the browser.
 *
 * TRACK IT is invite-only, so the database hook below refuses every new
 * account except the ones we allow:
 *   - Phase 1A: only your admin account (made once by `pnpm admin:create`).
 *   - Phase 1B: members who open a valid invite link.
 *
 * Created lazily, like the database, so `next build` never needs the secrets.
 */
function createAuth() {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // stay logged in for 30 days…
      updateAge: 60 * 60 * 24, // …renewed each day you use the app
    },
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => {
            if (isAdminEmail(newUser.email)) {
              const [existing] = await getDb()
                .select({ id: user.id })
                .from(user)
                .where(eq(user.email, newUser.email.toLowerCase()))
                .limit(1);
              if (!existing) return { data: newUser };
            }
            throw new APIError("FORBIDDEN", { message: "TRACK IT is for members. Ask Simar for an invite." });
          },
        },
      },
    },
    // Lets server code set the login cookie (must be the last plugin).
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { auth?: Auth };

export function getAuth(): Auth {
  globalForAuth.auth ??= createAuth();
  return globalForAuth.auth;
}
