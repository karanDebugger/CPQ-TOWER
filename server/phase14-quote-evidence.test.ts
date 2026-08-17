import { describe, expect, it } from "vitest";
import { getQuoteEvidenceBoundary, getQuoteEvidenceDecisionLabel, getQuoteEvidenceObservationLabel, getQuoteEvidenceVersionLabel } from "@shared/phase14";

describe("Phase 15 quote evidence presentation contract", () => {
  it("keeps version and source labels explicit", () => {
    expect(getQuoteEvidenceVersionLabel("synthetic-control-catalog-v1", "synthetic-generator-v1")).toBe("synthetic-control-catalog-v1 · synthetic-generator-v1");
  });

  it("distinguishes numeric thresholds from data-condition rules", () => {
    expect(getQuoteEvidenceObservationLabel(12, 18)).toBe("Threshold: 12 · Observed: 18");
    expect(getQuoteEvidenceObservationLabel(null, null)).toBe("Threshold: data condition · No numeric observation");
  });

  it("preserves explicit deterministic decision labels", () => {
    expect(getQuoteEvidenceDecisionLabel("TRIGGERED")).toBe("TRIGGERED");
    expect(getQuoteEvidenceDecisionLabel("NOT_TRIGGERED")).toBe("NOT_TRIGGERED");
  });

  it("keeps the production boundary visible", () => {
    expect(getQuoteEvidenceBoundary()).toContain("Synthetic/modelled evidence only");
    expect(getQuoteEvidenceBoundary()).toContain("not a production explanation");
  });
});
