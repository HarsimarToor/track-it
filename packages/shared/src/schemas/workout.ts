import { z } from "zod";

export const startWorkoutSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const workoutSetSchema = z.object({
  exerciseId: z.uuid(),
  reps: z.coerce.number().int().min(1, "At least 1 rep").max(300),
  /** 0 = bodyweight */
  weightKg: z.coerce.number().min(0).max(500, "Check the weight"),
});

export const exerciseSchema = z.object({
  name: z.string().trim().min(1, "Add a name").max(60),
  muscleGroup: z.string().trim().max(30).default("Other"),
});

export const notesSchema = z.object({ notes: z.string().trim().max(500) });

export const coachNoteSchema = z.object({ body: z.string().trim().min(1, "Write a note").max(2000) });
