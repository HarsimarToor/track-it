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

/** Google answers these when it's busy or hiccuping: worth trying again / another model. */
const RETRYABLE = new Set([429, 500, 503, 504]);

/**
 * GEMINI_MODEL can list several models, best first, separated by commas:
 *   GEMINI_MODEL=gemini-3.8-flash,gemini-3.7-flash
 * If the first is overloaded ("high demand"), the next one is tried, so a
 * busy model at Google doesn't break scanning for members.
 */
export async function readNutritionLabel(
  image: Buffer,
  mimeType: string,
): Promise<ScanResult | null> {
  const key = process.env.GEMINI_API_KEY;
  const models = (process.env.GEMINI_MODEL ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  if (!key || models.length === 0)
    throw new ScanUnavailableError("Set GEMINI_API_KEY and GEMINI_MODEL.");

  const body = JSON.stringify({
    contents: [
      {
        parts: [
          { inlineData: { mimeType, data: image.toString("base64") } },
          { text: PROMPT },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0,
      // Reading a label needs little reasoning: low thinking = much faster and cheaper.
      thinkingConfig: { thinkingLevel: "LOW" },
    },
  });

  // Each try waits at most 15 s, so a model that hangs doesn't use up the
  // whole budget: there's always time left for the next model. All within ~45 s.
  const deadline = Date.now() + 45_000;
  let last = "no answer";
  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const timeLeft = deadline - Date.now();
      if (timeLeft < 3_000)
        throw new ScanUnavailableError(`Out of time (last: ${last})`);

      let response: Response;
      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": key,
            },
            body,
            signal: AbortSignal.timeout(Math.min(timeLeft, 15_000)),
          },
        );
      } catch {
        // No answer within 15 s: move straight on to the next model.
        last = `${model} took too long`;
        console.error(`Gemini: ${last}`);
        break;
      }

      if (response.ok) return parseAnswer(await response.json());

      last = `${model} answered ${response.status}`;
      console.error(
        `Gemini error ${response.status} (${model}, try ${attempt})`,
        await response.text(),
      );
      if (!RETRYABLE.has(response.status)) throw new ScanUnavailableError(last);
      if (attempt === 1)
        await new Promise((resolve) => setTimeout(resolve, 1_500));
    }
  }
  throw new ScanUnavailableError(`Every model was busy (last: ${last})`);
}

function parseAnswer(data: {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}): ScanResult | null {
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
