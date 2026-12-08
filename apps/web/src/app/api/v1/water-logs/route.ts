import { addDays, waterLogSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { addWater, getProfile, todayFor } from "@/server/services/tracking.service";

/**
 * POST /api/v1/water-logs  { amountMl, date? }
 * date defaults to today in the member's timezone; up to 7 days back is allowed.
 * 201 { id } · 400 { errors }
 */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, waterLogSchema);
  if (!body.ok) return body.response;

  const today = todayFor(await getProfile(member.user.id));
  const date = body.data.date ?? today;
  if (date > today || date < addDays(today, -7)) return apiError(400, "You can log today or the last 7 days.");

  const row = await addWater(member.user.id, date, body.data.amountMl);
  return Response.json({ id: row?.id }, { status: 201 });
}
