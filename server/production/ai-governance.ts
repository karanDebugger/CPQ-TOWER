import type { EnterpriseRole, Permission } from "./rbac";
import { can } from "./rbac";

export type GroundingRecord = { source: string; quoteIds: string[]; fields: string[]; permission: Permission; role: EnterpriseRole };
export type AiTelemetry = { requestId: string; userId: string; role: EnterpriseRole; promptVersion: string; model: string; latencyMs: number; tokenUsage: number | null; estimatedCost: number | null; toolCalls: string[]; retrievalSources: string[]; fallbackUsed: boolean; outcome: "SUCCESS" | "REFUSED" | "ERROR"; errorCode?: string; createdAt: string };

export function authorizedGrounding(role: EnterpriseRole, permission: Permission, context: { source: string; quoteIds: string[]; fields: string[] }): GroundingRecord | null { if (!can(role, permission)) return null; return { ...context, permission, role }; }
export function refuseUnauthorized(role: EnterpriseRole, permission: Permission) { return { answer: "I cannot provide that information because your current role is not authorized for this data.", evidence: [], refusal: true, role, permission }; }
export function safeTelemetry(input: AiTelemetry): AiTelemetry { return Object.freeze({ ...input, retrievalSources: input.retrievalSources.slice(0, 20), toolCalls: input.toolCalls.slice(0, 20) }); }
export function validateAiOutput(output: { answer?: unknown; evidence?: unknown }) { return typeof output.answer === "string" && Array.isArray(output.evidence); }
