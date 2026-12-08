import { apiError, requireMemberApi } from "@/lib/api";
import { deleteWater } from "@/server/services/tracking.service";

/** DELETE /api/v1/water-logs/:id → 204 · 404 if it isn't yours or doesn't exist. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return apiError(404, "Not found.");

  const deleted = await deleteWater(member.user.id, id);
  if (!deleted) return apiError(404, "Not found.");
  return new Response(null, { status: 204 });
}
