import { scanResultSchema, type ScanResult } from "@track-it/shared";

/**
 * Reads a nutrition label with Gemini, called with plain fetch from the
 * server only. GEMINI_API_KEY never reaches the browser: the phone sends the
 * photo to OUR API, and only our server talks to Google.
 *
 * Gemini is asked for JSON in a fixed shape (responseSchema), and the answer
 * is checked again with Zod: nonsense (negative calories, missing fields)
 * becomes null → "couldn't read that, try a closer photo".
 */

const PROMPT = `You read nutrition facts labels from photos of food packaging (often from the Philippines).
Return the values PER 100 g (or per 100 ml for drinks). If the label only gives per-serving values,
convert them to per 100 using the serving size in grams or ml. Use kcal (if only kJ is given, divide by 4.184).
"name" is the product name if visible, otherwise a short description like "Chocolate drink".
"servingSize" is one serving in g or ml if printed, otherwise null.
If the photo is not a readable nutrition label, set "readable" to false and the numbers to 0.`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    readable: { type: "BOOLEAN" },
    name: { type: "STRING" },
    unit: { type: "STRING", enum: ["g", "ml"] },
    kcalPer100: { type: "NUMBER" },
    proteinPer100: { type: "NUMBER" },
    servingSize: { type: "NUMBER", nullable: true },
  },
  required: ["readable", "name", "unit", "kcalPer100", "proteinPer100"],
};

export class ScanUnavailableError extends Error {}

export async function readNutritionLabel(image: Buffer, mimeType: string): Promise<ScanResult | null> {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) throw new ScanUnavailableError("Set GEMINI_API_KEY and GEMINI_MODEL.");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ inlineData: { mimeType, data: image.toString("base64") } }, { text: PROMPT }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    },
  );

  if (!response.ok) {
    console.error("Gemini error", response.status, await response.text());
    throw new ScanUnavailableError(`Gemini answered ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  const parsed = scanResultSchema.safeParse(json);
  if (!parsed.success || !parsed.data.readable) return null;
  return parsed.data;
}
