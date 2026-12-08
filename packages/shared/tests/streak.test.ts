import { describe, expect, it } from "vitest";
import { addDays, localDate } from "../src/logic/dates";
import { calculateStreak } from "../src/logic/streak";

describe("dates", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("uses the member's timezone for 'today'", () => {
    // 20:00 UTC on Dec 8 is already Dec 9 in Manila.
    expect(localDate(new Date("2026-12-08T20:00:00Z"), "Asia/Manila")).toBe("2026-12-09");
  });
});

describe("streak", () => {
  it("counts consecutive days up to today", () => {
    expect(calculateStreak(["2026-12-06", "2026-12-07", "2026-12-08"], "2026-12-08").current).toBe(3);
  });

  it("keeps the streak alive while today isn't logged yet", () => {
    const s = calculateStreak(["2026-12-06", "2026-12-07"], "2026-12-08");
    expect(s.current).toBe(2);
    expect(s.loggedToday).toBe(false);
  });

  it("resets after a whole missed day but remembers the longest", () => {
    const s = calculateStreak(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05"], "2026-12-07");
    expect(s.current).toBe(0);
    expect(s.longest).toBe(3);
  });
});
