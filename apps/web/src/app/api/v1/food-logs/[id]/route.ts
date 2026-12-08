import { apiError, requireMemberApi } from "@/lib/api";
import { deleteFoodLog } from "@/server/services/food.service";

/** DELETE /api/v1/food-logs/:id → 204 · 404 if it isn't yours. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id) || !(await deleteFoodLog(member.user.id, id))) return apiError(404, "Not found.");
  return new Response(null, { status: 204 });
}
