import { acceptInviteSchema } from "@track-it/shared";
import { apiError, parseBody } from "@/lib/api";
import { acceptInvite } from "@/server/services/invite.service";

/**
 * POST /api/v1/invites/accept  { token, name, password, consent: true }
 * 201 { email } · 400 { errors } · 409 account exists · 410 link expired or used.
 * After 201 the browser signs in with the new email and password.
 */
export async function POST(request: Request) {
  const body = await parseBody(request, acceptInviteSchema);
  if (!body.ok) return body.response;

  const result = await acceptInvite(body.data);
  if (!result.ok) return apiError(result.status, result.error);
  return Response.json({ email: result.email }, { status: 201 });
}
