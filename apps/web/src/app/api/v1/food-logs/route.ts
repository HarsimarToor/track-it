import { addDays, foodLogSchema, LIMITS } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { logFood } from "@/server/services/food.service";
import { getProfile, todayFor } from "@/server/services/tracking.service";

/**
 * POST /api/v1/food-logs
 *   { foodId, amount, date? }          a saved food × amount
 *   { name, kcal, proteinG, date? }    a quick add
 * 201 { id } · 400 { errors } · 404 food not found
 */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, foodLogSchema);
  if (!body.ok) return body.response;

  const today = todayFor(await getProfile(member.user.id));
  const date = body.data.date ?? today;
  if (date > today || date < addDays(today, -LIMITS.logBackDays)) {
    return apiError(400, "You can log today or the last 7 days.");
  }

  const log = await logFood(member.user.id, date, body.data);
  if (!log) return apiError(404, "That food doesn't exist any more.");
  return Response.json({ id: log.id }, { status: 201 });
}
