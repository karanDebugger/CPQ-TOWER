export type QuoteStatus = "Draft" | "In Review" | "Released" | "Cancelled";
export type OrderStatus = "Not Converted" | "Order Pending" | "Ordered";
export type ApprovalStatus = "Not Required" | "Pending" | "Approved" | "Escalated";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type ExceptionType = "Configuration" | "Pricing" | "Approval" | "Documentation" | "Clarification" | "Process Delay" | "Other";

export type SyntheticQuote = {
  quoteId: string;
  createdAt: string;
  requestCompleteAt: string;
  releasedAt: string | null;
  productFamily: string;
  product: string;
  channel: string;
  region: string;
  quoteType: string;
  quoteStatus: QuoteStatus;
  orderStatus: OrderStatus;
  configurationStatus: "Valid" | "Needs Review" | "Blocked";
  options: string[];
  compatibilityStatus: "Compatible" | "Incompatible";
  requiredAttributeStatus: "Complete" | "Missing";
  configurationRevisionCount: number;
  priceVersion: string;
  currentPriceVersion: string;
  basePrice: number;
  quotedPrice: number;
  discountPercentage: number;
  pricingException: boolean;
  approvalRequired: boolean;
  approvalStatus: ApprovalStatus;
  approvalCreatedAt: string | null;
  approvalCompletedAt: string | null;
  approvalAgeHours: number;
  reworkFlag: boolean;
  reworkCount: number;
  customerClarificationCount: number;
  documentComplete: boolean;
  exceptionFlag: boolean;
  exceptionType: ExceptionType | null;
  convertedToOrder: boolean;
  orderDate: string | null;
  requestedDate: string;
  promisedDate: string;
  actualDate: string | null;
};

export type ControlFinding = {
  ruleId: string;
  ruleName: string;
  severity: "Info" | "Warning" | "Critical";
  action: "Flag" | "Block" | "Require Approval" | "Escalate";
  evidence: string;
  recommendation: string;
};

export type RiskAssessment = {
  score: number;
  level: RiskLevel;
  factors: Array<{ label: string; points: number; evidence: string }>;
  recommendation: string;
};

export type QualityReport = {
  score: number;
  completeness: number;
  validity: number;
  consistency: number;
  duplicateRate: number;
  timestampQuality: number;
  issueCount: number;
  correctedCount: number;
  issues: Array<{ category: string; count: number; examples: string[]; correction: string }>;
};

export const PILOT_SCOPE = {
  label: "SYNTHETIC PILOT SCOPE — FOR DEMONSTRATION ONLY",
  productFamily: "AquaCore Commercial Pumping",
  channel: "Distributor Network",
  region: "North India",
  quoteType: "Standard Solution Quote",
};

export const RULE_DEFINITIONS = [
  { id: "CFG-001", name: "Configuration compatibility", description: "Flags incompatible option combinations.", severity: "Critical", action: "Block", threshold: null, enabled: true },
  { id: "CFG-002", name: "Required attributes", description: "Flags missing mandatory configuration attributes.", severity: "Warning", action: "Flag", threshold: null, enabled: true },
  { id: "PRC-001", name: "Price version freshness", description: "Flags quotes using an older price version.", severity: "Warning", action: "Flag", threshold: null, enabled: true },
  { id: "PRC-002", name: "Discount threshold", description: "Routes discounts above the configured approval threshold.", severity: "Warning", action: "Require Approval", threshold: 12, enabled: true },
  { id: "DOC-001", name: "Document completeness", description: "Flags quotes missing required documentation.", severity: "Warning", action: "Flag", threshold: null, enabled: true },
  { id: "APR-001", name: "Approval aging", description: "Escalates approvals older than the configured age threshold.", severity: "Critical", action: "Escalate", threshold: 24, enabled: true },
] as const;
