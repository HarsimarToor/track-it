/**
 * Units. The database always stores metric (kg, ml); the screen converts
 * only when the user picked pounds. One place, so every screen agrees.
 */

export type WeightUnit = "kg" | "lb";

const LB_PER_KG = 2.204_622_621_8;

/** Rounds to `decimals` places without floating-point surprises like 73.30000001. */
export function round(value: number, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function kgToLb(kg: number) {
  return kg * LB_PER_KG;
}

export function lbToKg(lb: number) {
  return lb / LB_PER_KG;
}

/** 74.25 kg → "74.3 kg" or "163.7 lb" */
export function formatWeight(kg: number, unit: WeightUnit = "kg") {
  return unit === "kg" ? `${round(kg)} kg` : `${round(kgToLb(kg))} lb`;
}

/** 2600 → "2.6 L", 750 → "750 ml" */
export function formatWater(ml: number) {
  return ml >= 1000 ? `${round(ml / 1000)} L` : `${Math.round(ml)} ml`;
}
