import { describe, expect, it } from "vitest";
import { isPentairNavSection, PENTAIR_NAV_SECTIONS } from "@shared/phaseb-brand";

describe("Phase B brand/navigation contract", () => {
  it("defines the grouped internal information architecture", () => {
    expect(Object.values(PENTAIR_NAV_SECTIONS)).toEqual([
      "Overview",
      "CPQ Operations",
      "Intelligence",
      "Scenarios",
      "Platform",
    ]);
  });

  it("accepts only known navigation sections", () => {
    expect(isPentairNavSection("CPQ Operations")).toBe(true);
    expect(isPentairNavSection("unapproved section")).toBe(false);
  });
});
