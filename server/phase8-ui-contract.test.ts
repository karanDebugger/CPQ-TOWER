import { describe, expect, it } from "vitest";
import { getDashboardShortcutView, getPhase8ReadinessDescription, getPhase8ReadinessLabel, getQuoteExplorerEmptyState, isQuoteRowActivationKey, normalizeInitialView, PHASE8_READINESS, shouldPreserveDeepLink, shouldResetQuotePage } from "@shared/phase8";

describe("Phase 8 readiness UI contract", () => {
  it("keeps the demo and production decisions distinct", () => {
    expect(getPhase8ReadinessLabel()).toBe("DEMO-READY / NO-GO");
    expect(getPhase8ReadinessDescription()).toContain("Synthetic-only demo environment");
    expect(getPhase8ReadinessDescription()).toContain("Not production-certified");
  });

  it("retains the external gate count without claiming completion", () => {
    expect(PHASE8_READINESS.externalGateCount).toBe(5);
    expect(PHASE8_READINESS.productionGate).toBe("NO-GO");
  });

  it("maps dashboard shortcuts to existing views", () => {
    expect(getDashboardShortcutView("root-causes")).toBe("rootcause");
    expect(getDashboardShortcutView("queue")).toBe("exceptions");
  });

  it("normalizes the direct quotes link to the Quote Explorer", () => {
    expect(normalizeInitialView("quotes")).toBe("explorer");
    expect(normalizeInitialView("configure")).toBe("configure");
    expect(normalizeInitialView(null)).toBe("dashboard");
  });

  it("preserves a protected deep link while auth is resolving", () => {
    expect(shouldPreserveDeepLink("controls", true, false)).toBe(true);
    expect(shouldPreserveDeepLink("controls", false, false)).toBe(false);
    expect(shouldPreserveDeepLink("dashboard", true, false)).toBe(false);
    expect(shouldPreserveDeepLink("controls", true, true)).toBe(false);
  });

  it("resets quote pagination only when the query changes", () => {
    expect(shouldResetQuotePage("same", "same")).toBe(false);
    expect(shouldResetQuotePage("page=2", "risk=HIGH")).toBe(true);
  });

  it("keeps the Explorer empty state explicit and synthetic", () => {
    expect(getQuoteExplorerEmptyState().title).toContain("synthetic quotes");
    expect(getQuoteExplorerEmptyState().description).toContain("clear");
  });

  it("supports keyboard activation for quote rows", () => {
    expect(isQuoteRowActivationKey("Enter")).toBe(true);
    expect(isQuoteRowActivationKey(" ")).toBe(true);
    expect(isQuoteRowActivationKey("Escape")).toBe(false);
  });

  it("keeps context-reset navigation compatible with query-change pagination rules", () => {
    expect(shouldResetQuotePage("exceptionType=Pricing", "")).toBe(true);
    expect(shouldResetQuotePage("", "")).toBe(false);
  });
});
