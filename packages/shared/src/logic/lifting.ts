/**
 * Lifting maths. "Estimated 1-rep max" (Epley) turns any set into one
 * comparable number, so 80 kg × 5 and 70 kg × 10 can be compared fairly.
 */

export type LiftSet = { reps: number; weightKg: number };

export function estimatedOneRepMax({ reps, weightKg }: LiftSet) {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function bestOf(sets: LiftSet[]) {
  let heaviest = 0;
  let bestE1rm = 0;
  for (const set of sets) {
    heaviest = Math.max(heaviest, set.weightKg);
    bestE1rm = Math.max(bestE1rm, estimatedOneRepMax(set));
  }
  return { heaviest, bestE1rm };
}

/**
 * Is this set a personal record compared with everything before it?
 * A new heaviest weight, or a better estimated max (more reps at a weight).
 */
export function isPersonalRecord(set: LiftSet, previous: LiftSet[]) {
  if (previous.length === 0 || set.weightKg <= 0) return false;
  const before = bestOf(previous);
  return set.weightKg > before.heaviest || estimatedOneRepMax(set) > before.bestE1rm;
}

/** "3 × 8 @ 60 kg" when every set matches, otherwise "8, 8, 6 @ 60 kg" or "60×8, 65×6". */
export function summariseSets(sets: LiftSet[]) {
  if (sets.length === 0) return "";
  const weights = new Set(sets.map((s) => s.weightKg));
  const reps = new Set(sets.map((s) => s.reps));
  const kg = (w: number) => (w === 0 ? "bodyweight" : `${w} kg`);
  if (weights.size === 1 && reps.size === 1) return `${sets.length} × ${sets[0]!.reps} @ ${kg(sets[0]!.weightKg)}`;
  if (weights.size === 1) return `${sets.map((s) => s.reps).join(", ")} @ ${kg(sets[0]!.weightKg)}`;
  return sets.map((s) => `${s.weightKg}×${s.reps}`).join(", ");
}
