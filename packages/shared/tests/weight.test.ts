import { describe, expect, it } from "vitest";
import { daysUntilNextWeighIn, rateAdvice, weighInDue, weightTrend } from "../src/logic/weight";

describe("weight trend", () => {
  const entries = [
    { date: "2026-11-25", weightKg: 74.0 },
    { date: "2026-11-27", weightKg: 74.2 },
    { date: "2026-12-03", weightKg: 74.4 },
    { date: "2026-12-08", weightKg: 74.6 },
  ];

  it("averages the last 7 days and compares with the week before", () => {
    const t = weightTrend(entries, "2026-12-08");
    expect(t.average).toBeCloseTo(74.5);
    expect(t.weeklyChange).toBeCloseTo(0.4);
  });

  it("has no weekly change without last week's data", () => {
    expect(weightTrend([{ date: "2026-12-08", weightKg: 74 }], "2026-12-08").weeklyChange).toBeNull();
  });

  it("gives advice for the goal", () => {
    expect(rateAdvice(0.4, "gain")).toContain("on track");
    expect(rateAdvice(0.05, "gain")).toContain("Too slow");
    expect(rateAdvice(-0.5, "lose")).toContain("on track");
  });
});

describe("when to ask for a weigh-in", () => {
  it("asks daily weighers every new day", () => {
    expect(weighInDue("daily", "2026-12-08", "2026-12-08")).toBe(false);
    expect(weighInDue("daily", "2026-12-08", "2026-12-09")).toBe(true);
  });

  it("asks weekly weighers once 7 days have passed", () => {
    expect(weighInDue("weekly", "2026-12-08", "2026-12-14")).toBe(false);
    expect(weighInDue("weekly", "2026-12-08", "2026-12-15")).toBe(true);
    expect(daysUntilNextWeighIn("2026-12-08", "2026-12-12")).toBe(3);
  });

  it("never asks members without a scale, and always asks new members who have one", () => {
    expect(weighInDue("none", null, "2026-12-08")).toBe(false);
    expect(weighInDue("weekly", null, "2026-12-08")).toBe(true);
  });
});
