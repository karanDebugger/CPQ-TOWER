import { describe, expect, it } from "vitest";
import { getExceptionOperationResult, getPricingWaterfall, SYNTHETIC_ADAPTER_BOUNDARY } from "@shared/phase18-enterprise";

describe("Phase 18 enterprise capability contracts", () => {
  it("preserves the existing quote price while exposing a transparent waterfall", () => {
    const result = getPricingWaterfall({ basePrice: 1000, quotedPrice: 850, discountPercentage: 15, priceVersion: "2026.04", currentPriceVersion: "2026.04" });
    expect(result.listPrice).toBe(1000);
    expect(result.discountAmount).toBe(150);
    expect(result.netPrice).toBe(850);
    expect(result.versionStatus).toBe("CURRENT");
    expect(result.syntheticOnly).toBe(true);
  });

  it("labels stale price versions without changing the amount", () => {
    const result = getPricingWaterfall({ basePrice: 1200, quotedPrice: 1000, discountPercentage: 16.67, priceVersion: "2025.12", currentPriceVersion: "2026.04" });
    expect(result.netPrice).toBe(1000);
    expect(result.versionStatus).toBe("STALE");
  });

  it("returns an auditable synthetic triage operation", () => {
    const result = getExceptionOperationResult("TRIAGE", "Pricing", "HIGH");
    expect(result.nextStatus).toBe("Triaged");
    expect(result.auditLabel).toContain("Pricing");
    expect(result.syntheticOnly).toBe(true);
  });

  it("keeps the future production adapter boundary fail-closed", () => {
    expect(SYNTHETIC_ADAPTER_BOUNDARY.connectivity).toBe("DISABLED");
    expect(SYNTHETIC_ADAPTER_BOUNDARY.realSystemWrites).toBe(false);
    expect(SYNTHETIC_ADAPTER_BOUNDARY.environment).toBe("DEMO");
  });
});
