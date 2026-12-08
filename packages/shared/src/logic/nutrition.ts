/**
 * Food maths. A food stores its calories and protein per "base amount"
 * (100 g, 100 ml, or 1 piece); a log is that food × the amount eaten.
 */

export type FoodUnit = "g" | "ml" | "piece";

export type FoodValues = {
  unit: FoodUnit;
  /** 100 for g and ml, 1 for piece */
  baseAmount: number;
  kcal: number;
  proteinG: number;
};

export function baseAmountFor(unit: FoodUnit) {
  return unit === "piece" ? 1 : 100;
}

/** Calories and protein for `amount` of a food, rounded the way the app shows them. */
export function portion(food: FoodValues, amount: number) {
  const factor = amount / food.baseAmount;
  return {
    kcal: Math.round(food.kcal * factor),
    proteinG: Math.round(food.proteinG * factor * 10) / 10,
  };
}

/** "150 g", "250 ml", "2 pieces", "1 piece" */
export function formatAmount(amount: number, unit: FoodUnit) {
  if (unit === "piece") return `${amount} ${amount === 1 ? "piece" : "pieces"}`;
  return `${amount} ${unit}`;
}

/** The headline under the rings: what's left, in plain words. */
export function remainingText(eaten: { kcal: number; proteinG: number }, target: { kcal: number; proteinG: number }) {
  const kcalLeft = target.kcal - eaten.kcal;
  const proteinLeft = Math.max(0, Math.round(target.proteinG - eaten.proteinG));
  const kcalPart = kcalLeft >= 0 ? `${kcalLeft.toLocaleString("en-PH")} kcal left` : `${(-kcalLeft).toLocaleString("en-PH")} kcal over`;
  return proteinLeft > 0 ? `${kcalPart} · ${proteinLeft} g protein to go` : `${kcalPart} · protein done`;
}
