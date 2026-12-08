import { apiError, requireMemberApi } from "@/lib/api";
import { getDay, getProfile, todayFor } from "@/server/services/tracking.service";

/**
 * GET /api/v1/days/:date   (date = YYYY-MM-DD or "today")
 * Everything for one day in one call: targets, water, weight trend, streak.
 * The Today screen (and later the phone app) is built from this.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const profile = await getProfile(member.user.id);
  if (!profile) return apiError(404, "Finish onboarding first.");

  const { date: requested } = await params;
  const date = requested === "today" ? todayFor(profile) : requested;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return apiError(400, "Use a YYYY-MM-DD date.");

  return Response.json(await getDay(member.user.id, profile, date));
}
