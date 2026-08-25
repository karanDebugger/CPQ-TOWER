import { describe, expect, it } from "vitest";
import { clearExceptionDrilldown, getActiveFilterLabels, getDrilldownContextLabel } from "@shared/phase10";

describe("Phase 10 UI behavior contracts", () => {
  it("renders deterministic labels for active filters", () => {
    expect(getActiveFilterLabels({ exceptionType: "Pricing", risk: "HIGH", region: "" })).toEqual(["exception Type: Pricing", "risk: HIGH"]);
  });

  it("preserves the drill-down origin label", () => {
    expect(getDrilldownContextLabel("Pareto · Pricing")).toBe("Drill-down from Pareto · Pricing");
    expect(getDrilldownContextLabel(null)).toBe("Filtered synthetic quote view");
  });

  it("clears only the exception drill-down filter", () => {
    expect(clearExceptionDrilldown({ exceptionType: "Pricing", risk: "HIGH" })).toEqual({ exceptionType: "", risk: "HIGH" });
  });
});
