import { onboardingSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { getProfile, saveProfile } from "@/server/services/tracking.service";

/** GET /api/v1/profile → 200 { profile } · 404 before onboarding. */
export async function GET() {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const profile = await getProfile(member.user.id);
  if (!profile) return apiError(404, "Finish onboarding first.");
  return Response.json({ profile });
}

/**
 * PUT /api/v1/profile  { sex, birthYear, heightCm, weightKg, goalWeightKg, trainingDays, timezone }
 * Saves body stats, works out targets on the server, logs today's weight.
 * 200 { targets } · 400 { errors }
 */
export async function PUT(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, onboardingSchema);
  if (!body.ok) return body.response;

  const targets = await saveProfile(member.user.id, body.data);
  return Response.json({ targets });
}
