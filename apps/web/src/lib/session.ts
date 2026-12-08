import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { hasAccess, type MembershipStatus } from "@track-it/shared";
import { getMembership, statusOf, type MembershipRow } from "@/server/services/membership.service";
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

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** The caller's membership and status. You (the admin) always have access. */
export const getAccess = cache(
  async (user: CurrentUser): Promise<{ membership: MembershipRow | null; status: MembershipStatus }> => {
    if (user.isAdmin) return { membership: null, status: "active" };
    const membership = await getMembership(user.id);
    return { membership, status: statusOf(membership) };
  },
);

/** For pages: signed in, or off to the sign-in page. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** For members' screens: signed in AND membership active (or in grace). Otherwise /renew. */
export async function requireMember() {
  const user = await requireUser();
  const access = await getAccess(user);
  if (!hasAccess(access.status)) redirect("/renew");
  return { user, ...access };
}

/** For admin pages and actions: only you. Anyone else is sent away. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  if (!user.isAdmin) redirect("/today");
  return user;
}
