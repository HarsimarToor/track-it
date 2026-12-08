import { describe, expect, it } from "vitest";
import { extendedEndsAt, hasAccess, membershipStatus } from "../src/logic/membership";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("membershipStatus", () => {
  const endsAt = day("2026-12-31");

  it("is active before the end date", () => {
    expect(membershipStatus({ endsAt, cancelledAt: null }, day("2026-12-30"))).toBe("active");
  });

  it("gives 3 days of grace after the end date, then expires", () => {
    expect(membershipStatus({ endsAt, cancelledAt: null }, day("2027-01-02"))).toBe("grace");
    expect(membershipStatus({ endsAt, cancelledAt: null }, day("2027-01-03"))).toBe("expired");
  });

  it("keeps free memberships without an end date active forever", () => {
    expect(membershipStatus({ endsAt: null, cancelledAt: null }, day("2099-01-01"))).toBe("active");
  });

  it("treats a revoked membership as cancelled, whatever the dates", () => {
    expect(membershipStatus({ endsAt: null, cancelledAt: day("2026-12-01") })).toBe("cancelled");
  });

  it("allows access only while active or in grace", () => {
    expect(hasAccess("active")).toBe(true);
    expect(hasAccess("grace")).toBe(true);
    expect(hasAccess("expired")).toBe(false);
    expect(hasAccess("cancelled")).toBe(false);
  });
});

describe("extendedEndsAt", () => {
  it("adds 30 days to the current end date when paying early", () => {
    expect(extendedEndsAt(day("2026-12-31"), day("2026-12-25"))).toEqual(day("2027-01-30"));
  });

  it("starts from today when the membership already ended", () => {
    expect(extendedEndsAt(day("2026-11-01"), day("2026-12-08"))).toEqual(day("2027-01-07"));
  });

  it("starts from today for a brand-new member", () => {
    expect(extendedEndsAt(null, day("2026-12-08"))).toEqual(day("2027-01-07"));
  });
});
