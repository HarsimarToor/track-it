import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date");
const unit = z.enum(["g", "ml", "piece"]);

/** A food in "My foods": values per 100 g / 100 ml / 1 piece. */
export const foodSchema = z.object({
  name: z.string().trim().min(1, "Add a name").max(80),
  unit,
  kcal: z.coerce.number().min(0).max(5000, "Check the calories"),
  proteinG: z.coerce.number().min(0).max(500, "Check the protein"),
  defaultAmount: z.coerce.number().positive("Add an amount").max(5000),
  source: z.enum(["manual", "scan"]).default("manual"),
});

/** Log a saved food (built-in or yours) … */
const logSaved = z.object({
  foodId: z.uuid(),
  amount: z.coerce.number().positive("Add an amount").max(5000, "That's a lot. Check the amount"),
  date: isoDate.optional(),
});

/** … or a one-off entry with just the totals ("Quick add"). */
const logQuick = z.object({
  name: z.string().trim().min(1, "Add a name").max(80),
  kcal: z.coerce.number().min(0).max(5000, "Check the calories"),
  proteinG: z.coerce.number().min(0).max(500, "Check the protein"),
  date: isoDate.optional(),
});

export const foodLogSchema = z.union([logSaved, logQuick]);

export const copyDaySchema = z.object({ from: isoDate, to: isoDate.optional() });

/**
 * What Gemini must answer when reading a nutrition label. Anything outside
 * these ranges becomes "couldn't read that, try a closer photo".
 */
export const scanResultSchema = z.object({
  readable: z.boolean(),
  name: z.string().trim().max(80).default(""),
  unit: z.enum(["g", "ml"]).default("g"),
  kcalPer100: z.number().min(0).max(900),
  proteinPer100: z.number().min(0).max(100),
  servingSize: z.number().positive().max(2000).nullable().default(null),
});

export type FoodInput = z.infer<typeof foodSchema>;
export type FoodLogInput = z.infer<typeof foodLogSchema>;
export type ScanResult = z.infer<typeof scanResultSchema>;
