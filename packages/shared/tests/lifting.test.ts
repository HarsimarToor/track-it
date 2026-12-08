import { describe, expect, it } from "vitest";
import { estimatedOneRepMax, isPersonalRecord, summariseSets } from "../src/logic/lifting";

describe("lifting", () => {
  it("estimates a 1-rep max", () => {
    expect(estimatedOneRepMax({ reps: 1, weightKg: 100 })).toBe(100);
    expect(estimatedOneRepMax({ reps: 5, weightKg: 80 })).toBe(93.3);
  });

  it("spots a heavier weight or more reps as a record", () => {
    const before = [{ reps: 8, weightKg: 60 }];
    expect(isPersonalRecord({ reps: 5, weightKg: 62.5 }, before)).toBe(true);
    expect(isPersonalRecord({ reps: 10, weightKg: 60 }, before)).toBe(true);
    expect(isPersonalRecord({ reps: 8, weightKg: 60 }, before)).toBe(false);
  });

  it("never calls the very first set a record", () => {
    expect(isPersonalRecord({ reps: 8, weightKg: 60 }, [])).toBe(false);
  });

  it("summarises sets the short way", () => {
    expect(summariseSets([{ reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }, { reps: 8, weightKg: 60 }])).toBe("3 × 8 @ 60 kg");
    expect(summariseSets([{ reps: 8, weightKg: 60 }, { reps: 6, weightKg: 60 }])).toBe("8, 6 @ 60 kg");
    expect(summariseSets([{ reps: 8, weightKg: 60 }, { reps: 6, weightKg: 65 }])).toBe("60×8, 65×6");
  });
});
