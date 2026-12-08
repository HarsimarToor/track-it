import { apiError, requireMemberApi } from "@/lib/api";
import { readNutritionLabel } from "@/lib/gemini";
import { claimScan } from "@/server/services/scan.service";

/**
 * POST /api/v1/scan  (multipart, field "image": JPEG/PNG/WebP, max 4 MB)
 * 200 { result: { name, unit, kcalPer100, proteinPer100, servingSize }, remainingToday }
 * 422 couldn't read it · 429 over the limit · 503 scanning not set up
 * The photo is never stored.
 */
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;

  const form = await request.formData().catch(() => null);
  const image = form?.get("image");
  if (!(image instanceof File) || !TYPES.has(image.type)) return apiError(400, "Send a JPG, PNG or WebP photo.");
  if (image.size > 4 * 1024 * 1024) return apiError(400, "That photo is too large.");

  const allowance = await claimScan(member.user.id);
  if (!allowance.ok) return apiError(429, allowance.error);

  try {
    const result = await readNutritionLabel(Buffer.from(await image.arrayBuffer()), image.type);
    if (!result) return apiError(422, "Couldn't read that label. Try a closer, sharper photo of the nutrition facts.");
    return Response.json({ result, remainingToday: allowance.remainingToday });
  } catch (error) {
    // Not set up, Google down, or too slow: the member can still add it by hand.
    console.error("Scan failed", error);
    return apiError(503, "Scanning isn't available right now. Add the food by hand.");
  }
}
