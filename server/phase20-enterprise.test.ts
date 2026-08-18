import { describe, expect, it } from "vitest";
import { APPROVAL_MATRIX, ENTERPRISE_PRODUCTION_BOUNDARY, SAVED_VIEWS, buildAuthoringDraft, buildSyntheticForecast, evaluateAiQuality, simulateControlIntervention } from "@shared/phase20-enterprise";

describe("Phase 20 enterprise upgrade foundations", () => {
  it("creates a draft rule without activating it", () => {
    const draft = buildAuthoringDraft({ controlId: "PRC-003", name: "Margin floor", threshold: 20, severity: "Critical", ownerRole: "APPROVER", effectiveDate: "2026-09-01" });
    expect(draft.lifecycle).toBe("DRAFT");
    expect(draft.syntheticOnly).toBe(true);
  });
  it("keeps approval matrix and saved views deterministic", () => {
    expect(APPROVAL_MATRIX.map((route) => route.routeId)).toEqual(["APR-MARGIN-LOW", "APR-DISCOUNT-HIGH", "APR-CRITICAL"]);
    expect(SAVED_VIEWS).toHaveLength(3);
    expect(SAVED_VIEWS.every((view) => view.syntheticOnly)).toBe(true);
  });
  it("produces modelled AI quality and forecast outputs", () => {
    const quality = evaluateAiQuality();
    expect(quality.method).toBe("DETERMINISTIC_SYNTHETIC_EVALUATION");
    expect(quality.unsupportedAnswerRate).toBe(0);
    expect(buildSyntheticForecast(70, 30)).toHaveLength(3);
  });
  it("marks intervention results non-causal", () => {
    const result = simulateControlIntervention(70, 24, true);
    expect(result.controlled.exceptionRate).toBe(59.5);
    expect(result.causalClaim).toBe("NONE");
    expect(result.syntheticOnly).toBe(true);
  });
  it("fails closed for production activation", () => {
    expect(ENTERPRISE_PRODUCTION_BOUNDARY.realWrites).toBe(false);
    expect(ENTERPRISE_PRODUCTION_BOUNDARY.sso).toBe("NOT_CONFIGURED");
    expect(ENTERPRISE_PRODUCTION_BOUNDARY.durableEventStore).toBe("NOT_CONNECTED");
  });
});
