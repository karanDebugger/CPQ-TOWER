import { describe, expect, it } from "vitest";
import { buildQuoteTimeline, buildScenarioComparison, FUTURE_PRODUCTION_BOUNDARY, getMarginWaterfall } from "@shared/phase19-workbench";
import type { SyntheticQuote } from "@shared/cpq";

const quote: SyntheticQuote = {
  quoteId: "Q-TEST-19", createdAt: "2026-08-01T00:00:00.000Z", requestCompleteAt: "2026-08-01T02:00:00.000Z", releasedAt: null,
  productFamily: "AquaCore Commercial Pumping", product: "AquaCore 80", channel: "Distributor Network", region: "North India", quoteType: "Standard Solution Quote",
  quoteStatus: "Draft", orderStatus: "Not Converted", configurationStatus: "Valid", options: ["Standard"], compatibilityStatus: "Compatible", requiredAttributeStatus: "Complete", configurationRevisionCount: 1,
  priceVersion: "PV-2026.07", currentPriceVersion: "PV-2026.07", basePrice: 1000, quotedPrice: 850, discountPercentage: 15, pricingException: true,
  approvalRequired: true, approvalStatus: "Pending", approvalCreatedAt: "2026-08-01T02:00:00.000Z", approvalCompletedAt: null, approvalAgeHours: 30,
  reworkFlag: false, reworkCount: 0, customerClarificationCount: 0, documentComplete: true, exceptionFlag: true, exceptionType: "Pricing", convertedToOrder: false,
  orderDate: null, requestedDate: "2026-08-10T00:00:00.000Z", promisedDate: "2026-08-12T00:00:00.000Z", actualDate: null,
};

describe("Phase 19 Quote Control Workbench", () => {
  it("calculates a transparent synthetic margin waterfall", () => {
    const result = getMarginWaterfall(quote);
    expect(result.listPrice).toBe(1000);
    expect(result.discountAmount).toBe(150);
    expect(result.netPrice).toBe(850);
    expect(result.estimatedCost).toBe(620);
    expect(result.grossMargin).toBe(230);
    expect(result.grossMarginPercent).toBe(27.06);
    expect(result.syntheticOnly).toBe(true);
    expect(result.assumptions.length).toBeGreaterThan(0);
  });

  it("builds an ordered quote timeline with current approval and pending order", () => {
    const events = buildQuoteTimeline(quote);
    expect(events.map((event) => event.eventId)).toEqual(["configuration", "pricing", "quote", "approval", "order"]);
    expect(events[0].state).toBe("COMPLETE");
    expect(events[2].state).toBe("CURRENT");
    expect(events[3].state).toBe("CURRENT");
    expect(events[4].state).toBe("PENDING");
    expect(events.every((event) => event.syntheticOnly)).toBe(true);
  });

  it("keeps controlled scenario comparison explicitly modelled and non-causal", () => {
    const result = buildScenarioComparison({ exceptionRate: 70, cycleTimeHours: 30, grossMarginPercent: 27.1 });
    expect(result.controlled).toEqual({ exceptionRate: 62, cycleTimeHours: 26.8, grossMarginPercent: 29.5 });
    expect(result.modeledDelta).toEqual({ exceptionRate: -8, cycleTimeHours: -3.2, grossMarginPercent: 2.4 });
    expect(result.causalClaim).toBe("NONE");
    expect(result.syntheticOnly).toBe(true);
  });

  it("fails closed at the future production boundary", () => {
    expect(FUTURE_PRODUCTION_BOUNDARY.adapter).toBe("SyntheticAdapter");
    expect(FUTURE_PRODUCTION_BOUNDARY.realWrites).toBe(false);
    expect(FUTURE_PRODUCTION_BOUNDARY.durableEventStore).toBe("NOT_CONNECTED");
    expect(FUTURE_PRODUCTION_BOUNDARY.deferred).toContain("enterprise SSO");
  });
});
