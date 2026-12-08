import { addDays, LIMITS, startWorkoutSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { getProfile, todayFor } from "@/server/services/tracking.service";
import { listWorkouts, startWorkout } from "@/server/services/workout.service";

/** GET /api/v1/workouts → { workouts } (most recent first) */
export async function GET() {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  return Response.json({ workouts: await listWorkouts(member.user.id) });
}

/** POST /api/v1/workouts { date? } → 201 { id }: today's workout (made if it doesn't exist yet). */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, startWorkoutSchema);
  if (!body.ok) return body.response;

  const today = todayFor(await getProfile(member.user.id));
  const date = body.data.date ?? today;
  if (date > today || date < addDays(today, -LIMITS.logBackDays)) return apiError(400, "You can log today or the last 7 days.");

  const workout = await startWorkout(member.user.id, date);
  return Response.json({ id: workout.id }, { status: 201 });
}
