export type WorkspaceRole = "SALES" | "APPROVER" | "ADMIN" | "AUDITOR" | "EXECUTIVE";
export type ApprovalRoute = { routeId: string; condition: string; ownerRole: WorkspaceRole; threshold: number | null; active: boolean; syntheticOnly: true };
export type AuthoringDraft = { controlId: string; name: string; threshold: number | null; severity: "Info" | "Warning" | "Critical"; ownerRole: WorkspaceRole; effectiveDate: string; lifecycle: "DRAFT"; syntheticOnly: true };
export type SavedView = { id: string; name: string; description: string; filters: Record<string, string>; syntheticOnly: true };
export type AiEvaluationSummary = { groundedAnswerRate: number; citationCoverage: number; refusalQuality: number; unsupportedAnswerRate: number; latencyMsP95: number; method: "DETERMINISTIC_SYNTHETIC_EVALUATION"; syntheticOnly: true };
export type ForecastPoint = { period: string; projectedExceptionRate: number; projectedApprovalAgeHours: number; confidence: "MODELLED"; syntheticOnly: true };

export const WORKSPACE_ROLES: WorkspaceRole[] = ["SALES", "APPROVER", "ADMIN", "AUDITOR", "EXECUTIVE"];
export const APPROVAL_MATRIX: ApprovalRoute[] = [
  { routeId: "APR-MARGIN-LOW", condition: "Gross margin below 20%", ownerRole: "APPROVER", threshold: 20, active: true, syntheticOnly: true },
  { routeId: "APR-DISCOUNT-HIGH", condition: "Discount above 12%", ownerRole: "APPROVER", threshold: 12, active: true, syntheticOnly: true },
  { routeId: "APR-CRITICAL", condition: "Critical exception", ownerRole: "ADMIN", threshold: null, active: true, syntheticOnly: true },
];
export const SAVED_VIEWS: SavedView[] = [
  { id: "stale-price", name: "High-risk stale-price quotes", description: "Quotes with elevated risk and an outdated price version.", filters: { risk: "HIGH", priceVersion: "STALE" }, syntheticOnly: true },
  { id: "aging-24", name: "Approval aging >24h", description: "Synthetic approvals above the escalation threshold.", filters: { approvalAge: ">24" }, syntheticOnly: true },
  { id: "missing-docs", name: "Missing documents", description: "Quotes awaiting technical or commercial documents.", filters: { documentComplete: "false" }, syntheticOnly: true },
];

export function buildAuthoringDraft(input: { controlId: string; name: string; threshold: number | null; severity: "Info" | "Warning" | "Critical"; ownerRole: WorkspaceRole; effectiveDate: string }): AuthoringDraft { return { ...input, lifecycle: "DRAFT", syntheticOnly: true }; }
export function evaluateAiQuality(): AiEvaluationSummary { return { groundedAnswerRate: 100, citationCoverage: 100, refusalQuality: 100, unsupportedAnswerRate: 0, latencyMsP95: 18, method: "DETERMINISTIC_SYNTHETIC_EVALUATION", syntheticOnly: true }; }
export function buildSyntheticForecast(exceptionRate: number, approvalAgeHours: number): ForecastPoint[] { return [1, 2, 3].map((offset) => ({ period: `T+${offset} month`, projectedExceptionRate: Math.max(0, Math.round((exceptionRate - offset * 1.8) * 10) / 10), projectedApprovalAgeHours: Math.max(0, Math.round((approvalAgeHours - offset * 0.9) * 10) / 10), confidence: "MODELLED", syntheticOnly: true })); }
export function simulateControlIntervention(exceptionRate: number, cycleTimeHours: number, tighten: boolean) { const factor = tighten ? 0.85 : 1.08; return { baseline: { exceptionRate, cycleTimeHours }, controlled: { exceptionRate: Math.round(exceptionRate * factor * 10) / 10, cycleTimeHours: Math.round(cycleTimeHours * (tighten ? 0.92 : 1.04) * 10) / 10 }, assumption: tighten ? "Earlier validation and stricter approval routing" : "Looser threshold and lower intervention friction", causalClaim: "NONE" as const, syntheticOnly: true as const }; }
export const ENTERPRISE_PRODUCTION_BOUNDARY = { durableEventStore: "NOT_CONNECTED" as const, sso: "NOT_CONFIGURED" as const, observability: "LOCAL_ONLY" as const, securityScans: "CI_READY_EXTERNAL_EXECUTION" as const, realWrites: false as const, syntheticOnly: true as const };
