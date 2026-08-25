import { describe, expect, it } from "vitest";
import { getAssistantEvidenceBoundary, getConfigurationEvidenceLabel } from "@shared/phase12";

describe("Phase 12 AI evidence presentation", () => {
  it("formats configuration evidence with version, threshold, observed value, and decision", () => {
    expect(getConfigurationEvidenceLabel({ controlId: "PRC-002", name: "Discount threshold", version: 2, threshold: 12, observedValue: 18, decision: "TRIGGERED", quoteId: "Q-100000", syntheticOnly: true })).toContain("PRC-002 · v2 · threshold 12 · observed 18 · TRIGGERED");
  });

  it("keeps the evidence boundary explicit", () => {
    expect(getAssistantEvidenceBoundary()).toContain("Synthetic/modelled evidence only");
    expect(getAssistantEvidenceBoundary()).toContain("not a production explanation");
  });
});
