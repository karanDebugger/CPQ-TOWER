import { RULE_DEFINITIONS } from "@shared/cpq";

export type ConfigureRule = {
  controlId: string;
  name: string;
  description: string;
  threshold: number | null;
  severity: string;
  action: string;
  enabled: boolean;
  version: number;
  lifecycle: "DRAFT" | "TESTING" | "PENDING_APPROVAL" | "ACTIVE" | "SUSPENDED" | "RETIRED";
  effectiveAt: string | null;
  lastModifiedBy: string;
};

export type ConfigureInput = Pick<ConfigureRule, "controlId" | "threshold" | "enabled">;

export const DEFAULT_CONFIGURE_RULES: ConfigureRule[] = RULE_DEFINITIONS.map((rule) => ({
  controlId: rule.id,
  name: rule.name,
  description: rule.description,
  threshold: rule.threshold,
  severity: rule.severity,
  action: rule.action,
  enabled: rule.enabled,
  version: 1,
  lifecycle: "ACTIVE",
  effectiveAt: "2026-08-17T00:00:00.000Z",
  lastModifiedBy: "synthetic-seed",
}));

export function validateConfigureInput(input: ConfigureInput) {
  const errors: string[] = [];
  const rule = DEFAULT_CONFIGURE_RULES.find((candidate) => candidate.controlId === input.controlId);
  if (!rule) errors.push("Unknown control rule.");
  if (input.threshold !== null && (!Number.isFinite(input.threshold) || input.threshold < 0 || input.threshold > 100)) errors.push("Threshold must be between 0 and 100.");
  if (rule?.controlId === "APR-001" && input.threshold !== null && input.threshold > 720) errors.push("Approval aging threshold cannot exceed 720 hours.");
  if (rule?.controlId === "CFG-001" && input.threshold !== null) errors.push("Configuration compatibility does not support a numeric threshold.");
  return { valid: errors.length === 0, errors } as const;
}

export function previewConfigureChange(current: ConfigureRule, proposed: ConfigureInput, affectedQuoteCount: number) {
  const validation = validateConfigureInput(proposed);
  if (!validation.valid) return { valid: false as const, errors: validation.errors, current, proposed, affectedQuoteCount: 0, additionalApprovals: 0 };
  const thresholdChanged = current.threshold !== proposed.threshold;
  const affected = thresholdChanged ? affectedQuoteCount : 0;
  return { valid: true as const, errors: [], current, proposed, affectedQuoteCount: affected, additionalApprovals: current.controlId === "PRC-002" ? affected : 0 };
}

export function createConfigureVersion(current: ConfigureRule, proposed: ConfigureInput, actor: string): ConfigureRule {
  const validation = validateConfigureInput(proposed);
  if (!validation.valid) throw new Error(validation.errors.join(" "));
  return { ...current, ...proposed, version: current.version + 1, lifecycle: "DRAFT", effectiveAt: null, lastModifiedBy: actor };
}

export function configureAuditSummary(current: ConfigureRule, next: ConfigureRule) {
  return { entityType: "control_configuration", entityId: next.controlId, action: "VERSION_CREATED", previousVersion: current.version, newVersion: next.version, changeSummary: `${current.name}: ${current.threshold ?? "none"} → ${next.threshold ?? "none"}; enabled ${current.enabled} → ${next.enabled}` };
}
