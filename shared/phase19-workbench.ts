import type { ExceptionType, RiskLevel, SyntheticQuote } from "@shared/cpq";

export type MarginWaterfall = {
  listPrice: number;
  discountAmount: number;
  netPrice: number;
  estimatedCost: number;
  grossMargin: number;
  grossMarginPercent: number;
  assumptions: string[];
  syntheticOnly: true;
};

export function getMarginWaterfall(quote: Pick<SyntheticQuote, "basePrice" | "quotedPrice" | "discountPercentage" | "productFamily">): MarginWaterfall {
  const round = (value: number) => Math.round(value * 100) / 100;
  const estimatedCost = round(quote.basePrice * (quote.productFamily.includes("AquaCore") ? 0.62 : 0.66));
  const netPrice = round(quote.quotedPrice);
  const grossMargin = round(netPrice - estimatedCost);
  return {
    listPrice: round(quote.basePrice),
    discountAmount: round(Math.max(0, quote.basePrice - netPrice)),
    netPrice,
    estimatedCost,
    grossMargin,
    grossMarginPercent: netPrice ? round(grossMargin / netPrice * 100) : 0,
    assumptions: ["Estimated cost is a synthetic percentage of list price.", "Freight, tax, rebates, and currency conversion are excluded."],
    syntheticOnly: true,
  };
}

export type WorkbenchOperation = "TRIAGE" | "ASSIGN" | "REQUEST_ACTION" | "RESOLVE" | "CLOSE";
export const WORKBENCH_OPERATIONS: WorkbenchOperation[] = ["TRIAGE", "ASSIGN", "REQUEST_ACTION", "RESOLVE", "CLOSE"];

export type QuoteTimelineEvent = {
  eventId: string;
  label: string;
  detail: string;
  state: "COMPLETE" | "CURRENT" | "PENDING" | "BLOCKED";
  syntheticOnly: true;
};

export function buildQuoteTimeline(quote: Pick<SyntheticQuote, "configurationStatus" | "quoteStatus" | "approvalStatus" | "orderStatus" | "priceVersion" | "currentPriceVersion">): QuoteTimelineEvent[] {
  return [
    { eventId: "configuration", label: "Configuration", detail: quote.configurationStatus, state: quote.configurationStatus === "Valid" ? "COMPLETE" : "BLOCKED", syntheticOnly: true },
    { eventId: "pricing", label: "Pricing", detail: `${quote.priceVersion}${quote.priceVersion === quote.currentPriceVersion ? " · current" : " · stale"}`, state: quote.priceVersion === quote.currentPriceVersion ? "COMPLETE" : "CURRENT", syntheticOnly: true },
    { eventId: "quote", label: "Quote", detail: quote.quoteStatus, state: quote.quoteStatus === "Released" ? "COMPLETE" : "CURRENT", syntheticOnly: true },
    { eventId: "approval", label: "Approval", detail: quote.approvalStatus, state: quote.approvalStatus === "Approved" || quote.approvalStatus === "Not Required" ? "COMPLETE" : "CURRENT", syntheticOnly: true },
    { eventId: "order", label: "Order handoff", detail: quote.orderStatus, state: quote.orderStatus === "Ordered" ? "COMPLETE" : "PENDING", syntheticOnly: true },
  ];
}

export type ScenarioComparison = {
  baseline: { exceptionRate: number; cycleTimeHours: number; grossMarginPercent: number };
  controlled: { exceptionRate: number; cycleTimeHours: number; grossMarginPercent: number };
  modeledDelta: { exceptionRate: number; cycleTimeHours: number; grossMarginPercent: number };
  assumptions: string[];
  causalClaim: "NONE";
  syntheticOnly: true;
};

export function buildScenarioComparison(baseline: { exceptionRate: number; cycleTimeHours: number; grossMarginPercent: number }): ScenarioComparison {
  const controlled = { exceptionRate: Math.max(0, baseline.exceptionRate - 8), cycleTimeHours: Math.max(0, Math.round((baseline.cycleTimeHours - 3.2) * 10) / 10), grossMarginPercent: Math.round((baseline.grossMarginPercent + 2.4) * 10) / 10 };
  return { baseline, controlled, modeledDelta: { exceptionRate: Math.round((controlled.exceptionRate - baseline.exceptionRate) * 10) / 10, cycleTimeHours: Math.round((controlled.cycleTimeHours - baseline.cycleTimeHours) * 10) / 10, grossMarginPercent: Math.round((controlled.grossMarginPercent - baseline.grossMarginPercent) * 10) / 10 }, assumptions: ["Synthetic intervention assumes earlier validation and approval routing.", "No actual customer or production outcome is inferred."], causalClaim: "NONE", syntheticOnly: true };
}

export type FutureProductionBoundary = {
  adapter: "SyntheticAdapter";
  realWrites: false;
  durableEventStore: "NOT_CONNECTED";
  identitySource: "DEMO_SESSION";
  deferred: string[];
};

export const FUTURE_PRODUCTION_BOUNDARY: FutureProductionBoundary = { adapter: "SyntheticAdapter", realWrites: false, durableEventStore: "NOT_CONNECTED", identitySource: "DEMO_SESSION", deferred: ["CRM/ERP/CPQ adapter", "durable event store", "enterprise SSO", "hosted security evidence"] };

export function workbenchAuditLabel(operation: WorkbenchOperation, quoteId: string, exceptionType: ExceptionType | null, risk: RiskLevel) { return `${operation} · ${quoteId} · ${exceptionType ?? "No exception"} · ${risk} · synthetic audit`; }
