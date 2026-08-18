import { describe, expect, it } from "vitest";
import { getNavigationAccessibility } from "@shared/phasee-accessibility";

describe("Phase E navigation accessibility contract", () => {
  it("provides a stable accessible name and tooltip for compact navigation", () => {
    expect(getNavigationAccessibility("Configure", false)).toEqual({
      ariaLabel: "Configure",
      ariaCurrent: undefined,
      title: "Configure",
    });
  });

  it("marks only the active route as the current page", () => {
    expect(getNavigationAccessibility("Quote explorer", true).ariaCurrent).toBe("page");
    expect(getNavigationAccessibility("Quote explorer", false).ariaCurrent).toBeUndefined();
  });
});
