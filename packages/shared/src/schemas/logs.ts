import { z } from "zod";
import { WEIGH_IN_FREQUENCIES } from "../logic/weight";

/** What the app sends to log things. The same rules run in the browser and on the server. */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date");

export const onboardingSchema = z.object({
  sex: z.enum(["male", "female"], { error: "Pick one" }),
  birthYear: z.coerce.number().int().min(1930, "Check the year").max(2015, "Check the year"),
  heightCm: z.coerce.number().min(120, "In centimetres, e.g. 175").max(230, "In centimetres, e.g. 175"),
  weightKg: z.coerce.number().min(30, "In kilos, e.g. 70").max(250, "In kilos, e.g. 70"),
  goalWeightKg: z.coerce.number().min(30, "In kilos").max(250, "In kilos"),
  trainingDays: z.coerce.number().int().min(0).max(7),
  weighInFrequency: z.enum(WEIGH_IN_FREQUENCIES, { error: "Pick one" }),
  timezone: z.string().min(1).max(64),
});

export const waterLogSchema = z.object({
  amountMl: z.coerce.number().int().min(50, "At least 50 ml").max(3000, "At most 3 L at once"),
  date: isoDate.optional(),
});

export const weighInSchema = z.object({
  weightKg: z.coerce.number().min(30, "Check the weight").max(250, "Check the weight"),
  date: isoDate.optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type WaterLogInput = z.infer<typeof waterLogSchema>;
export type WeighInInput = z.infer<typeof weighInSchema>;
