import { describe, expect, it } from "vitest";
import { SYNTHETIC_CONFIGURATION_DEFAULTS, buildSyntheticPricingHandoff } from "@shared/phase16-configure";
import { canApproveJourney, canHandoffJourney, canRejectJourney, transitionJourney, type SyntheticQuoteJourney } from "@shared/phase17-cpq-journey";

function journey(): SyntheticQuoteJourney {
  const handoff = buildSyntheticPricingHandoff(SYNTHETIC_CONFIGURATION_DEFAULTS);
  if (!handoff.ok) throw new Error("Expected synthetic defaults to price.");
  return { configuration: SYNTHETIC_CONFIGURATION_DEFAULTS, configurationSignature: "synthetic-signature", handoffId: handoff.handoffId, quoteId: handoff.quoteId, quotedPrice: handoff.pricedAmount, quoteState: "DRAFT", approvalDecision: "PENDING", approvedBy: null, orderState: "NOT_READY", orderId: null, trace: [{ eventId: "JOURNEY-0", type: "QUOTE_CREATED", actor: "synthetic-pricing-engine", role: "system", occurredAt: "2026-08-18T00:00:00.000Z", detail: "Synthetic quote created.", syntheticOnly: true }], syntheticOnly: true };
}

describe("Phase 17 synthetic Configure → Quote → Approval → Order journey", () => {
  it("moves a valid synthetic quote through approval to order handoff", () => {
    const requested = transitionJourney(journey(), "REQUEST_APPROVAL", "synthetic-admin", "admin");
    expect(requested.quoteState).toBe("PENDING_APPROVAL");
    expect(canApproveJourney("admin", requested.quoteState)).toBe(true);
    const approved = transitionJourney(requested, "APPROVE", "synthetic-admin", "admin");
    expect(approved.quoteState).toBe("APPROVED");
    expect(canHandoffJourney("admin", approved.quoteState, approved.orderState)).toBe(true);
    const ordered = transitionJourney(approved, "ORDER_HANDOFF", "synthetic-admin", "admin");
    expect(ordered.quoteState).toBe("ORDERED");
    expect(ordered.orderState).toBe("HANDED_OFF");
    expect(ordered.orderId).toMatch(/^SYN-ORD-/);
    expect(ordered.trace.map((event) => event.type)).toEqual(["QUOTE_CREATED", "APPROVAL_REQUESTED", "APPROVED", "ORDER_HANDOFF"]);
  });

  it("rejects a pending quote and blocks order handoff", () => {
    const requested = transitionJourney(journey(), "REQUEST_APPROVAL", "synthetic-admin", "admin");
    expect(canRejectJourney("admin", requested.quoteState)).toBe(true);
    const rejected = transitionJourney(requested, "REJECT", "synthetic-admin", "admin");
    expect(rejected.quoteState).toBe("REJECTED");
    expect(rejected.orderState).toBe("NOT_READY");
    expect(() => transitionJourney(rejected, "ORDER_HANDOFF", "synthetic-admin", "admin")).toThrow(/Invalid synthetic journey transition/);
  });

  it("does not allow analyst approval or order handoff", () => {
    const requested = transitionJourney(journey(), "REQUEST_APPROVAL", "synthetic-analyst", "user");
    expect(canApproveJourney("user", requested.quoteState)).toBe(false);
    expect(canRejectJourney("user", requested.quoteState)).toBe(false);
    expect(canHandoffJourney("user", "APPROVED", "READY_FOR_HANDOFF")).toBe(false);
  });

  it("enforces invalid state transitions", () => {
    expect(() => transitionJourney(journey(), "APPROVE", "synthetic-admin", "admin")).toThrow(/Invalid synthetic journey transition/);
    expect(() => transitionJourney(journey(), "ORDER_HANDOFF", "synthetic-admin", "admin")).toThrow(/Invalid synthetic journey transition/);
  });
});
