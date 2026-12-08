import { describe, expect, it } from "vitest";
import { formatWater, formatWeight, kgToLb, lbToKg, round } from "../src/logic/units";

describe("units", () => {
  it("rounds without floating-point noise", () => {
    expect(round(73.25)).toBe(73.3);
    expect(round(0.1 + 0.2, 2)).toBe(0.3);
  });

  it("converts kg ↔ lb and back to the same number", () => {
    expect(round(kgToLb(100))).toBe(220.5);
    expect(round(lbToKg(kgToLb(74.3)))).toBe(74.3);
  });

  it("formats weight in the user's unit", () => {
    expect(formatWeight(74.25)).toBe("74.3 kg");
    expect(formatWeight(74.25, "lb")).toBe("163.7 lb");
  });

  it("formats water in ml or litres", () => {
    expect(formatWater(750)).toBe("750 ml");
    expect(formatWater(2600)).toBe("2.6 L");
  });
});
