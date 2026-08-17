export type QuoteEvidenceDecision = "TRIGGERED" | "NOT_TRIGGERED";

export type QuoteEvidencePresentation = {
  controlId: string;
  decision: QuoteEvidenceDecision;
  controlVersion: string;
  sourceDataVersion: string;
  threshold: number | null;
  observedValue: number | null;
};

export function getQuoteEvidenceBoundary() {
  return "Synthetic/modelled evidence only · deterministic evaluation, not a production explanation";
}

export function getQuoteEvidenceObservationLabel(threshold: number | null, observedValue: number | null) {
  const thresholdLabel = threshold === null ? "Threshold: data condition" : `Threshold: ${threshold}`;
  const observedLabel = observedValue === null ? "No numeric observation" : `Observed: ${observedValue}`;
  return `${thresholdLabel} · ${observedLabel}`;
}

export function getQuoteEvidenceVersionLabel(controlVersion: string, sourceDataVersion: string) {
  return `${controlVersion} · ${sourceDataVersion}`;
}

export function getQuoteEvidenceDecisionLabel(decision: QuoteEvidenceDecision) {
  return decision === "TRIGGERED" ? "TRIGGERED" : "NOT_TRIGGERED";
}
