import { workoutSetSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { addSet } from "@/server/services/workout.service";

/** POST /api/v1/workouts/:id/sets { exerciseId, reps, weightKg } → 201 { id } */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  const body = await parseBody(request, workoutSetSchema);
  if (!body.ok) return body.response;
  const set = /^[0-9a-f-]{36}$/.test(id) ? await addSet(member.user.id, id, body.data) : null;
  if (!set) return apiError(404, "Workout or exercise not found.");
  return Response.json({ id: set.id }, { status: 201 });
}
