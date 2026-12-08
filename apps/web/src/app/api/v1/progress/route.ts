import { addDays } from "@track-it/shared";
import { apiError, requireMemberApi } from "@/lib/api";
import { getDailyTotals, getLiftTrends, getStreak, getWeightHistory } from "@/server/services/progress.service";
import { getProfile, todayFor } from "@/server/services/tracking.service";

/** GET /api/v1/progress → weight (90 days), daily totals (14 days), top lifts (90 days), streak. */
export async function GET() {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const profile = await getProfile(member.user.id);
  if (!profile) return apiError(404, "Finish onboarding first.");
  const today = todayFor(profile);
  const id = member.user.id;

  const [weight, days, lifts, streak] = await Promise.all([
    getWeightHistory(id, addDays(today, -89), today),
    getDailyTotals(id, addDays(today, -13), today),
    getLiftTrends(id, addDays(today, -89), today),
    getStreak(id, today),
  ]);
  return Response.json({ weight, days, lifts, streak });
}
