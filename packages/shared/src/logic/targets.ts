/**
 * Daily targets from body stats. Shown with the reasoning on the last
 * onboarding step, so members know where the numbers come from.
 *
 * Calories: Mifflin–St Jeor (resting burn) × activity from training days,
 * then a surplus to gain or a deficit to lose. Protein from bodyweight.
 * Water about 35 ml per kg. General guidance, not medical advice.
 */

export type Sex = "male" | "female";
export type Goal = "gain" | "lose" | "maintain";

export type BodyStats = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  trainingDays: number;
};

export type Targets = {
  goal: Goal;
  restingKcal: number;
  maintenanceKcal: number;
  kcal: number;
  proteinG: number;
  waterMl: number;
};

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** More than half a kilo away from the goal counts as gaining or losing. */
export function goalFrom(weightKg: number, goalWeightKg: number): Goal {
  if (goalWeightKg - weightKg > 0.5) return "gain";
  if (weightKg - goalWeightKg > 0.5) return "lose";
  return "maintain";
}

export function activityFactor(trainingDays: number) {
  if (trainingDays <= 0) return 1.2;
  if (trainingDays <= 2) return 1.375;
  if (trainingDays <= 4) return 1.55;
  if (trainingDays <= 6) return 1.725;
  return 1.9;
}

/** +300 kcal for a lean gain (~0.25–0.5 kg a week); −400 kcal to lose steadily. */
const ADJUSTMENT: Record<Goal, number> = { gain: 300, lose: -400, maintain: 0 };

export function calculateTargets(stats: BodyStats): Targets {
  const goal = goalFrom(stats.weightKg, stats.goalWeightKg);
  const resting =
    10 * stats.weightKg + 6.25 * stats.heightCm - 5 * stats.age + (stats.sex === "male" ? 5 : -161);
  const maintenance = resting * activityFactor(stats.trainingDays);

  return {
    goal,
    restingKcal: Math.round(resting),
    maintenanceKcal: roundTo(maintenance, 50),
    kcal: roundTo(maintenance + ADJUSTMENT[goal], 50),
    // 2 g per kg to build muscle; a little more while losing, to keep it.
    proteinG: roundTo(stats.weightKg * (goal === "lose" ? 2.2 : 2), 5),
    waterMl: roundTo(stats.weightKg * 35, 100),
  };
}

export function ageFrom(birthYear: number, now: Date = new Date()) {
  return now.getFullYear() - birthYear;
}
