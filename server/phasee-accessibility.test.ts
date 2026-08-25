import { describe, expect, it } from "vitest";
import { getNavigationAccessibility } from "@shared/phasee-accessibility";

describe("Phase E navigation accessibility contract", () => {
  it("provides a stable accessible name and tooltip for compact navigation", () => {
    expect(getNavigationAccessibility("Configure", false)).toEqual({
      "aria-label": "Configure",
      "aria-current": undefined,
      title: "Configure",
    });
  });

  it("marks only the active route as the current page", () => {
    expect(getNavigationAccessibility("Quote explorer", true)["aria-current"]).toBe("page");
    expect(getNavigationAccessibility("Quote explorer", false)["aria-current"]).toBeUndefined();
  });
});
