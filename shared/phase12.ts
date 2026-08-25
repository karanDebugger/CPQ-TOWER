export type ConfigurationEvidenceSummary = { controlId: string; name: string; version: number; threshold: number | null; observedValue: number | null; decision: "TRIGGERED" | "NOT_TRIGGERED"; quoteId: string; syntheticOnly: true };

export function getConfigurationEvidenceLabel(evidence: ConfigurationEvidenceSummary) {
  const threshold = evidence.threshold === null ? "data-condition" : `threshold ${evidence.threshold}`;
  const observed = evidence.observedValue === null ? "no numeric observation" : `observed ${evidence.observedValue}`;
  return `${evidence.controlId} · v${evidence.version} · ${threshold} · ${observed} · ${evidence.decision}`;
}

export function getAssistantEvidenceBoundary() {
  return "Synthetic/modelled evidence only · not a production explanation";
}
