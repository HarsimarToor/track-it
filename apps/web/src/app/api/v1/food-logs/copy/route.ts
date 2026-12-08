import { addDays, copyDaySchema, LIMITS } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { copyDay } from "@/server/services/food.service";
import { getProfile, todayFor } from "@/server/services/tracking.service";

/** POST /api/v1/food-logs/copy { from, to? } → 201 { copied } (to defaults to today) */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, copyDaySchema);
  if (!body.ok) return body.response;

  const today = todayFor(await getProfile(member.user.id));
  const to = body.data.to ?? today;
  if (to > today || to < addDays(today, -LIMITS.logBackDays)) return apiError(400, "You can log today or the last 7 days.");

  const copied = await copyDay(member.user.id, body.data.from, to);
  return Response.json({ copied }, { status: 201 });
}
