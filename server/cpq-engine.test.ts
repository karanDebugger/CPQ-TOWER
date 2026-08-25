import { describe, expect, it } from "vitest";
import { generateQuotes, evaluateControls, getBreakdowns, getBusinessCase, getControlEffectiveness, getControlEvaluationEvidence, getControls, getExceptionPriority, getGroundedContext, getIntelligence, getKpis, getManagementBrief, getPareto, getQualityReport, getRisk, getPilot, getTrends, simulateScenario } from "./cpq-engine";

const rows = generateQuotes(10000, 42);

describe("synthetic CPQ foundation", () => {
  it("generates the requested reproducible population", () => {
    expect(rows).toHaveLength(10000);
    expect(generateQuotes(5, 42)).toEqual(generateQuotes(5, 42));
    expect(rows[0]?.quoteId).toBe("Q-100000");
  });

  it("generates correlated failure signals rather than empty random rows", () => {
    expect(rows.filter((row) => row.reworkFlag).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.exceptionFlag).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.priceVersion !== row.currentPriceVersion).length).toBeGreaterThan(0);
    expect(rows.filter((row) => row.convertedToOrder).length).toBeGreaterThan(0);
  });

  it("returns a transparent quality report", () => {
    const quality = getQualityReport(rows);
    expect(quality.score).toBeGreaterThan(90);
    expect(quality.issueCount).toBeGreaterThan(0);
    expect(quality.issues.some((issue) => issue.category === "Outdated price versions")).toBe(true);
  });
});

describe("CPQ KPI engine", () => {
  const kpis = getKpis(rows);
  it("calculates core metrics on the underlying population", () => {
    expect(kpis.totalQuotes).toBe(10000);
    expect(kpis.quoteCycleTime).toBeGreaterThan(0);
    expect(kpis.firstTimeRight).toBeGreaterThanOrEqual(0);
    expect(kpis.firstTimeRight).toBeLessThanOrEqual(100);
    expect(kpis.conversion).toBeGreaterThanOrEqual(0);
    expect(kpis.conversion).toBeLessThanOrEqual(100);
  });

  it("calculates a dynamic Pareto whose cumulative share ends at 100", () => {
    const pareto = getPareto(rows);
    expect(pareto.length).toBeGreaterThan(2);
    expect(pareto.at(-1)?.cumulative).toBe(100);
    expect(pareto[0].count).toBeGreaterThanOrEqual(pareto[1].count);
  });
});

describe("controls, risk, pilot, and business case", () => {
  it("executes each enabled catalog rule against a matching synthetic record", () => {
    const cases = [
      ["CFG-001", (row: typeof rows[number]) => row.compatibilityStatus === "Incompatible"],
      ["CFG-002", (row: typeof rows[number]) => row.requiredAttributeStatus === "Missing"],
      ["PRC-001", (row: typeof rows[number]) => row.priceVersion !== row.currentPriceVersion],
      ["PRC-002", (row: typeof rows[number]) => row.discountPercentage > 12],
      ["DOC-001", (row: typeof rows[number]) => !row.documentComplete],
      ["APR-001", (row: typeof rows[number]) => row.approvalRequired && row.approvalAgeHours > 24],
    ] as const;
    cases.forEach(([ruleId, predicate]) => {
      const quote = rows.find(predicate);
      expect(quote, `fixture for ${ruleId}`).toBeDefined();
      expect(getControls(quote!).some((finding) => finding.ruleId === ruleId)).toBe(true);
    });
  });

  it("emits reproducible explainability evidence for every configured control", () => {
    const quote = rows.find((row) => getControls(row).length > 0)!;
    const evidence = getControlEvaluationEvidence(quote, "2026-08-17T00:00:00.000Z");
    expect(evidence).toHaveLength(6);
    expect(evidence.some((item) => item.triggered)).toBe(true);
    expect(evidence.every((item) => item.quoteId === quote.quoteId)).toBe(true);
    expect(evidence.every((item) => item.controlVersion === "synthetic-control-catalog-v1")).toBe(true);
    expect(evidence.every((item) => item.sourceDataVersion === "synthetic-generator-v1")).toBe(true);
    expect(evidence.every((item) => item.evaluatedBy === "deterministic-control-engine")).toBe(true);
    expect(evidence.every((item) => item.why.length > 0 && item.recommendation.length > 0)).toBe(true);
    expect(evidence.every((item) => ["TRIGGERED", "NOT_TRIGGERED"].includes(item.decision))).toBe(true);
    expect(evidence.every((item) => item.threshold === null || typeof item.threshold === "number")).toBe(true);
    expect(evidence.every((item) => item.observedValue === null || typeof item.observedValue === "number")).toBe(true);
    expect(evidence.some((item) => item.controlId === "PRC-002" && item.threshold === 12 && item.observedValue !== null)).toBe(true);
  });

  it("does not emit a finding for a disabled catalog rule", () => {
    const quote = rows.find((row) => row.priceVersion !== row.currentPriceVersion)!;
    const disabledCatalog = [{ id: "PRC-001", name: "Price version freshness", description: "", severity: "Warning", action: "Flag", threshold: null, enabled: false }] as const;
    expect(evaluateControls(quote, disabledCatalog)).toEqual([]);
  });

  it("fires the required control family for a high-risk quote", () => {
    const quote = rows.find((row) => row.compatibilityStatus === "Incompatible" && row.priceVersion !== row.currentPriceVersion && row.discountPercentage > 12 && !row.documentComplete && row.approvalAgeHours > 24);
    expect(quote).toBeDefined();
    const findings = getControls(quote!);
    expect(findings.map((finding) => finding.ruleId)).toEqual(expect.arrayContaining(["CFG-001", "PRC-001", "PRC-002", "DOC-001", "APR-001"]));
    const risk = getRisk(quote!, rows);
    expect(risk.score).toBeGreaterThanOrEqual(70);
    expect(risk.level).toBe("HIGH");
    expect(risk.factors.length).toBeGreaterThan(2);
  });

  it("aggregates trend and root-cause dimensions from the data", () => {
    const trends = getTrends(rows);
    const breakdowns = getBreakdowns(rows);
    expect(trends.length).toBeGreaterThan(1);
    expect(trends.every((row) => row.quoteCount > 0)).toBe(true);
    expect(breakdowns.timePeriod.length).toBe(trends.length);
    expect(breakdowns.riskLevel).toHaveLength(3);
  });

  it("exposes an explicit explainable intelligence signal beyond baseline risk", () => {
    const intelligence = getIntelligence(rows);
    expect(intelligence.method).toContain("anomaly");
    expect(intelligence.baselineP90Hours).toBeGreaterThan(0);
    expect(intelligence.anomalyCount).toBeGreaterThan(0);
    expect(intelligence.anomalies[0]).toHaveProperty("recommendedAction");
  });

  it("builds grounded context with an evidence boundary", () => {
    const context = getGroundedContext("What should management prioritize?", rows);
    expect(context).toContain("Synthetic demonstration data only");
    expect(context).toContain("topLeakageDrivers");
  });

  it("produces a reproducible simulated pilot and labeled business case", () => {
    const pilot = getPilot(rows);
    expect(pilot.sampleSize).toBeGreaterThan(0);
    expect(pilot.assumptions.length).toBeGreaterThan(3);
    expect(pilot.after.priceBookDefectRate).toBeLessThanOrEqual(pilot.before.priceBookDefectRate);
    const businessCase = getBusinessCase({ annualVolume: 24000, reworkHours: 1.8, hourlyCost: 28, expediteCost: 42, marginProtection: 180000, implementationCost: 120000, maintenanceCost: 40000 });
    expect(businessCase.label).toContain("NOT REALIZED");
    expect(businessCase.annualizedBenefit).toBeDefined();
  });
});


describe("Phase 2 decision support", () => {
  it("returns explainable anomaly evidence from synthetic data", () => {
    const sample = generateQuotes(500, 42);
    const intelligence = getIntelligence(sample);
    expect(intelligence.method).toContain("Explainable");
    expect(intelligence.anomalies[0]).toEqual(expect.objectContaining({ quoteId: expect.any(String), baselineP90Hours: expect.any(Number), recommendedAction: expect.any(String) }));
  });

  it("prioritizes exceptions with a reproducible explainable score", () => {
    const sample = generateQuotes(500, 42);
    const quote = sample.find((item) => item.exceptionFlag)!;
    const priority = getExceptionPriority(quote, sample);
    expect(priority.priority).toMatch(/^P[0-3]$/);
    expect(priority.reasons.length).toBeGreaterThan(2);
    expect(priority.recommendation.length).toBeGreaterThan(10);
  });

  it("calculates control effectiveness as simulated proxies", () => {
    const effectiveness = getControlEffectiveness(generateQuotes(500, 42));
    expect(effectiveness).toHaveLength(6);
    expect(effectiveness.every((item) => item.simulatedPreventedEvents >= 0 && item.note.includes("simulated"))).toBe(true);
  });

  it("generates a grounded management brief from current analytics", () => {
    const brief = getManagementBrief(generateQuotes(500, 42));
    expect(brief.findings.length).toBeGreaterThan(1);
    expect(brief.label).toContain("SYNTHETIC");
  });

  it("keeps what-if scenarios reproducible and labelled", () => {
    const sample = generateQuotes(500, 42);
    const inputs = { discountThreshold: 12, approvalSlaHours: 24, configurationCoverage: 0.8, requiredFieldCompliance: 0.8, priceVersionEnforcement: 0.8, documentCompleteness: 0.8, controlAdoption: 0.8 };
    const first = simulateScenario(sample, inputs);
    const second = simulateScenario(sample, inputs);
    expect(first.scenarioId).toBe(second.scenarioId);
    expect(first.reproducibility).toEqual(second.reproducibility);
    expect(first.proposed).toEqual(second.proposed);
    expect(first.executedAt).not.toBe("");
    expect(first.label).toContain("SIMULATED");
    expect(first.affectedVolume).toBeGreaterThan(0);
  });
});
