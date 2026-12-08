import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth, isAdminEmail } from "./auth";

/**
 * Who is calling? Reads the login cookie and looks the session up in the
 * database. `cache` = asked many times while drawing one page, looked up once.
 */
export const getCurrentUser = cache(async () => {
  const result = await getAuth().api.getSession({ headers: await headers() });
  if (!result) return null;
  return { ...result.user, isAdmin: isAdminEmail(result.user.email) };
});

/** For pages: signed in, or off to the sign-in page. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** For admin pages and actions: only you. Anyone else is sent away. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (!user.isAdmin) redirect("/today");
  return user;
}
