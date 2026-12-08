import { apiError } from "@/lib/api";
import { getAccess, getCurrentUser } from "@/lib/session";

/**
 * GET /api/v1/me → who am I and can I use the app?
 * 200 { user, membership: { status, plan, endsAt } } · 401 when signed out.
 * The phone app calls this on start-up.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return apiError(401, "Sign in first.");
  const { membership, status } = await getAccess(user);

  return Response.json({
    user: { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin },
    membership: { status, plan: membership?.plan ?? null, endsAt: membership?.endsAt ?? null },
  });
}
