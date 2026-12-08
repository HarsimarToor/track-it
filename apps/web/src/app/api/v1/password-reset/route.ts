import { resetPasswordSchema } from "@track-it/shared";
import { apiError, parseBody } from "@/lib/api";
import { resetPassword } from "@/server/services/password-reset.service";

/**
 * POST /api/v1/password-reset  { token, password }
 * 200 { ok: true } · 400 { errors } · 410 link expired or used.
 * Signs the member out everywhere; they sign in again with the new password.
 */
export async function POST(request: Request) {
  const body = await parseBody(request, resetPasswordSchema);
  if (!body.ok) return body.response;

  const done = await resetPassword(body.data);
  if (!done) return apiError(410, "This link has expired or was already used. Ask Simar for a new one.");
  return Response.json({ ok: true });
}
