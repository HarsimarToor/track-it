import type { z } from "zod";
import { hasAccess } from "@track-it/shared";
import { getAccess, getCurrentUser } from "./session";

/**
 * Small helpers so every /api/v1 route answers the same way:
 *   200/201 { …data }   400 { errors: { field: message } }   4xx { error: "message" }
 * The phone app (Phase 6) relies on these shapes.
 */

export function apiError(status: number, error: string) {
  return Response.json({ error }, { status });
}

/** Reads a JSON body and checks it with a Zod schema. */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (parsed.success) return { ok: true as const, data: parsed.data as z.infer<T> };

  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return { ok: false as const, response: Response.json({ errors }, { status: 400 }) };
}

/**
 * For /api/v1 routes that read or write a member's data: signed in (401)
 * and membership active or in grace (403). Returns the member, or the
 * error response to send.
 */
export async function requireMemberApi() {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, response: apiError(401, "Sign in first.") };
  const { status } = await getAccess(user);
  if (!hasAccess(status)) {
    return { ok: false as const, response: apiError(403, "Your membership has ended. Renew to keep logging.") };
  }
  return { ok: true as const, user };
}
