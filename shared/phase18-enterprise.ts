import type { ExceptionType, RiskLevel, SyntheticQuote } from "@shared/cpq";

export type PricingWaterfall = {
  listPrice: number;
  discountAmount: number;
  netPrice: number;
  discountPercentage: number;
  priceVersion: string;
  versionStatus: "CURRENT" | "STALE";
  currency: "SYNTHETIC-USD";
  syntheticOnly: true;
};

export function getPricingWaterfall(quote: Pick<SyntheticQuote, "basePrice" | "quotedPrice" | "discountPercentage" | "priceVersion" | "currentPriceVersion">): PricingWaterfall {
  const round = (value: number) => Math.round(value * 100) / 100;
  return {
    listPrice: round(quote.basePrice),
    discountAmount: round(Math.max(0, quote.basePrice - quote.quotedPrice)),
    netPrice: round(quote.quotedPrice),
    discountPercentage: quote.discountPercentage,
    priceVersion: quote.priceVersion,
    versionStatus: quote.priceVersion === quote.currentPriceVersion ? "CURRENT" : "STALE",
    currency: "SYNTHETIC-USD",
    syntheticOnly: true,
  };
}

export type ExceptionOperation = "TRIAGE" | "ASSIGN" | "REQUEST_ACTION" | "RESOLVE";
export type ExceptionOperationResult = {
  operation: ExceptionOperation;
  nextStatus: "Triaged" | "Assigned" | "Action Required" | "Resolved";
  auditLabel: string;
  syntheticOnly: true;
};

export const EXCEPTION_OPERATION_LABELS: Record<ExceptionOperation, string> = {
  TRIAGE: "Triage",
  ASSIGN: "Assign owner",
  REQUEST_ACTION: "Request action",
  RESOLVE: "Resolve",
};

export function getExceptionOperationResult(operation: ExceptionOperation, exceptionType: ExceptionType | null, risk: RiskLevel): ExceptionOperationResult {
  const nextStatus = operation === "TRIAGE" ? "Triaged" : operation === "ASSIGN" ? "Assigned" : operation === "REQUEST_ACTION" ? "Action Required" : "Resolved";
  return { operation, nextStatus, auditLabel: `${operation} synthetic ${exceptionType ?? "exception"} (${risk})`, syntheticOnly: true };
}

export type ProductionAdapterBoundary = {
  adapterName: "SyntheticAdapter";
  environment: "DEMO";
  connectivity: "DISABLED";
  realSystemWrites: false;
  handoffContract: "CONFIGURE_QUOTE_APPROVAL_ORDER";
};

export const SYNTHETIC_ADAPTER_BOUNDARY: ProductionAdapterBoundary = {
  adapterName: "SyntheticAdapter",
  environment: "DEMO",
  connectivity: "DISABLED",
  realSystemWrites: false,
  handoffContract: "CONFIGURE_QUOTE_APPROVAL_ORDER",
};
