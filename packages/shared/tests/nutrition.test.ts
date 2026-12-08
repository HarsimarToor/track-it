import { describe, expect, it } from "vitest";
import { formatAmount, portion, remainingText } from "../src/logic/nutrition";

describe("nutrition", () => {
  const rice = { unit: "g" as const, baseAmount: 100, kcal: 130, proteinG: 2.7 };
  const egg = { unit: "piece" as const, baseAmount: 1, kcal: 72, proteinG: 6.3 };

  it("scales per-100 g values to the amount eaten", () => {
    expect(portion(rice, 250)).toEqual({ kcal: 325, proteinG: 6.8 });
  });

  it("multiplies per-piece values", () => {
    expect(portion(egg, 4)).toEqual({ kcal: 288, proteinG: 25.2 });
  });

  it("formats amounts", () => {
    expect(formatAmount(1, "piece")).toBe("1 piece");
    expect(formatAmount(3, "piece")).toBe("3 pieces");
    expect(formatAmount(250, "ml")).toBe("250 ml");
  });

  it("says what's left in plain words", () => {
    expect(remainingText({ kcal: 2150, proteinG: 100 }, { kcal: 3000, proteinG: 150 })).toBe(
      "850 kcal left · 50 g protein to go",
    );
    expect(remainingText({ kcal: 3100, proteinG: 160 }, { kcal: 3000, proteinG: 150 })).toBe("100 kcal over · protein done");
  });
});
