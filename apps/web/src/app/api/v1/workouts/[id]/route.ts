import { notesSchema } from "@track-it/shared";
import { apiError, parseBody, requireMemberApi } from "@/lib/api";
import { deleteWorkout, getWorkout, saveNotes } from "@/server/services/workout.service";

type Context = { params: Promise<{ id: string }> };
const isId = (id: string) => /^[0-9a-f-]{36}$/.test(id);

/** GET /api/v1/workouts/:id → the workout grouped by exercise, with "last time" and records. */
export async function GET(_request: Request, { params }: Context) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  const workout = isId(id) ? await getWorkout(member.user.id, id) : null;
  if (!workout) return apiError(404, "Not found.");
  return Response.json(workout);
}

/** PATCH /api/v1/workouts/:id { notes } */
export async function PATCH(request: Request, { params }: Context) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  const body = await parseBody(request, notesSchema);
  if (!body.ok) return body.response;
  if (!isId(id) || !(await saveNotes(member.user.id, id, body.data.notes))) return apiError(404, "Not found.");
  return Response.json({ ok: true });
}

/** DELETE /api/v1/workouts/:id → 204 (its sets go with it) */
export async function DELETE(_request: Request, { params }: Context) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  if (!isId(id) || !(await deleteWorkout(member.user.id, id))) return apiError(404, "Not found.");
  return new Response(null, { status: 204 });
}
