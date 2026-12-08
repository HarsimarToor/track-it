import { foodSchema } from "@track-it/shared";
import { parseBody, requireMemberApi } from "@/lib/api";
import { createFood, listFoods } from "@/server/services/food.service";

/** GET /api/v1/foods?q=rice → { foods } (built-in + yours, recently used first) */
export async function GET(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 40) ?? "";
  return Response.json({ foods: await listFoods(member.user.id, query) });
}

/** POST /api/v1/foods { name, unit, kcal, proteinG, defaultAmount, source? } → 201 { food } */
export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const body = await parseBody(request, foodSchema);
  if (!body.ok) return body.response;
  return Response.json({ food: await createFood(member.user.id, body.data) }, { status: 201 });
}
