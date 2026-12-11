import { z } from "zod";
import { apiError, parseBody } from "@/lib/api";
import { getAccess, getCurrentUser } from "@/lib/session";
import { deleteAccount } from "@/server/services/account.service";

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

/**
 * DELETE /api/v1/me  { confirm: "DELETE" }
 * Deletes the caller's account and everything they logged. Works even when
 * their membership has ended (it's their data). 204 · 400 · 401 · 403 (admin).
 */
export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return apiError(401, "Sign in first.");
  const body = await parseBody(request, z.object({ confirm: z.literal("DELETE") }));
  if (!body.ok) return body.response;
  if (!(await deleteAccount(user.id))) return apiError(403, "This account can't be deleted here.");
  return new Response(null, { status: 204 });
}
