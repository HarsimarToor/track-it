import { describe, expect, it } from "vitest";
import { activityFactor, calculateTargets, goalFrom } from "../src/logic/targets";

describe("targets", () => {
  it("works out a gaining member's targets", () => {
    // Resting 1752.5 × 1.55 = 2716 maintenance; +300 to gain → 3016 → 3000 (nearest 50).
    expect(
      calculateTargets({ sex: "male", age: 21, heightCm: 178, weightKg: 74, goalWeightKg: 85, trainingDays: 4 }),
    ).toEqual({ goal: "gain", restingKcal: 1753, maintenanceKcal: 2700, kcal: 3000, proteinG: 150, waterMl: 2600 });
  });

  it("uses a deficit and more protein when losing", () => {
    const t = calculateTargets({ sex: "female", age: 30, heightCm: 160, weightKg: 70, goalWeightKg: 60, trainingDays: 3 });
    expect(t.goal).toBe("lose");
    expect(t.kcal).toBe(1750); // resting 1389 × 1.55 = 2153 − 400 = 1753 → 1750
    expect(t.proteinG).toBe(155); // 70 × 2.2 = 154 → 155
  });

  it("treats a goal within half a kilo as maintaining", () => {
    expect(goalFrom(74, 74.4)).toBe("maintain");
    expect(goalFrom(74, 75)).toBe("gain");
  });

  it("raises activity with training days", () => {
    expect(activityFactor(0)).toBe(1.2);
    expect(activityFactor(4)).toBe(1.55);
    expect(activityFactor(7)).toBe(1.9);
  });
});
