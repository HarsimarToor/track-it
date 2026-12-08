import { addDays, weighInSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { getProfile, logWeight, todayFor } from "@/server/services/tracking.service";

/**
 * PUT /api/v1/weigh-ins  { weightKg, date? }
 * One weight per day: logging again replaces it. 200 { ok } · 400 { errors }
 */
export async function PUT(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, weighInSchema);
  if (!body.ok) return body.response;

  const today = todayFor(await getProfile(member.user.id));
  const date = body.data.date ?? today;
  if (date > today || date < addDays(today, -7)) return apiError(400, "You can log today or the last 7 days.");

  await logWeight(member.user.id, date, body.data.weightKg);
  return Response.json({ ok: true });
}
