import { apiError, requireMemberApi } from "@/lib/api";
import { deleteSet } from "@/server/services/workout.service";

/** DELETE /api/v1/workouts/:id/sets/:setId → 204 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; setId: string }> }) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id, setId } = await params;
  const ok = /^[0-9a-f-]{36}$/.test(id) && /^[0-9a-f-]{36}$/.test(setId) && (await deleteSet(member.user.id, id, setId));
  if (!ok) return apiError(404, "Not found.");
  return new Response(null, { status: 204 });
}
