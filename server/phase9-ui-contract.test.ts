import { describe, expect, it } from "vitest";
import { getExceptionEmptyState, getExplorerPageAfterSort, getMetricShortcutView, getParetoExplorerFilter, toggleSort } from "@shared/phase9";

describe("Phase 9 UI behavior contracts", () => {
  it("maps actionable KPI cards to meaningful views", () => {
    expect(getMetricShortcutView("scope")).toBe("explorer");
    expect(getMetricShortcutView("rework")).toBe("exceptions");
    expect(getMetricShortcutView("approval")).toBe("exceptions");
    expect(getMetricShortcutView("conversion")).toBe("explorer");
  });

  it("toggles sort direction and uses risk-safe defaults", () => {
    expect(toggleSort("createdAt", "createdAt", "desc")).toEqual({ sort: "createdAt", direction: "asc" });
    expect(toggleSort("createdAt", "risk", "asc")).toEqual({ sort: "risk", direction: "desc" });
    expect(toggleSort("risk", "risk", "desc")).toEqual({ sort: "risk", direction: "asc" });
  });

  it("keeps exception empty-state guidance explicit", () => {
    const state = getExceptionEmptyState();
    expect(state.title).toContain("No exceptions");
    expect(state.description).toContain("Clear");
  });

  it("routes Pareto categories into the Explorer filter contract", () => {
    expect(getParetoExplorerFilter("Pricing")).toEqual({ view: "explorer", exceptionType: "Pricing" });
  });

  it("resets Explorer pagination after sorting", () => {
    expect(getExplorerPageAfterSort()).toBe(1);
  });

  it("keeps Pareto origin routing stable for Explorer context", () => {
    expect(getParetoExplorerFilter("Approval")).toEqual({ view: "explorer", exceptionType: "Approval" });
    expect(toggleSort("risk", "risk", "asc")).toEqual({ sort: "risk", direction: "desc" });
  });
});
