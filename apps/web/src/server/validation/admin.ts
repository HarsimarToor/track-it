import { z } from "zod";

/** Checks for the admin forms. Form values arrive as text, so numbers are coerced. */

export const PAYMENT_METHODS = ["gcash", "maya", "cash", "other"] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");

export const inviteSchema = z.discriminatedUnion("plan", [
  z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Check the email")),
    plan: z.literal("paid"),
    amountPhp: z.coerce.number().int().min(0).max(100_000),
    method: z.enum(PAYMENT_METHODS),
  }),
  z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Check the email")),
    plan: z.literal("free"),
    /** Empty = free forever. */
    freeUntil: isoDate.optional().or(z.literal("")),
  }),
]);

export const paymentSchema = z.object({
  amountPhp: z.coerce.number().int().min(1, "Enter the amount").max(100_000),
  method: z.enum(PAYMENT_METHODS),
  reference: z.string().trim().max(60).optional(),
});

export const freeSchema = z.object({ freeUntil: isoDate.optional().or(z.literal("")) });

/** Targets the coach sets by hand (sane ranges, so a typo can't save 30,000 kcal). */
export const targetsSchema = z.object({
  kcal: z.coerce.number().int().min(1000, "At least 1,000 kcal").max(6000, "At most 6,000 kcal"),
  proteinG: z.coerce.number().int().min(30, "At least 30 g").max(400, "At most 400 g"),
  waterMl: z.coerce.number().int().min(1000, "At least 1,000 ml").max(6000, "At most 6,000 ml"),
});
