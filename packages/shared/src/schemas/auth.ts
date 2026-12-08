import { z } from "zod";

/**
 * What the sign-up and reset forms send. The same schemas check the form in
 * the browser and the request on the server (and later in the phone app).
 */

const password = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128, "That's too long");

/** Invite links carry a random 43-character token. */
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/, "This link isn't valid");

export const acceptInviteSchema = z.object({
  token,
  name: z.string().trim().min(1, "Add your name").max(60),
  password,
  consent: z.literal(true, { error: "Tick the box to continue" }),
});

export const resetPasswordSchema = z.object({ token, password });

export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
