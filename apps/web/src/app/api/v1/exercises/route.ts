import { exerciseSchema } from "@track-it/shared";
import { parseBody, requireMemberApi } from "@/lib/api";
import { createExercise, listExercises } from "@/server/services/workout.service";

/** GET /api/v1/exercises → { exercises } (built-in + yours) */
export async function GET() {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  return Response.json({ exercises: await listExercises(member.user.id) });
}

/** POST /api/v1/exercises { name, muscleGroup? } → 201 { exercise } */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, exerciseSchema);
  if (!body.ok) return body.response;
  const exercise = await createExercise(member.user.id, body.data.name, body.data.muscleGroup);
  return Response.json({ exercise }, { status: 201 });
}
