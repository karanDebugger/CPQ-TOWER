import {
  ControlFinding,
  ExceptionType,
  PILOT_SCOPE,
  QualityReport,
  QuoteStatus,
  RiskAssessment,
  RiskLevel,
  RULE_DEFINITIONS,
  SyntheticQuote,
} from "@shared/cpq";

const PRODUCTS = ["AquaCore 40", "AquaCore 80", "AquaCore 120", "AquaCore 160"];
const FAMILIES = [PILOT_SCOPE.productFamily, "AquaPure Filtration", "FlowGuard Irrigation", "ClearWave Pool Systems"];
const CHANNELS = [PILOT_SCOPE.channel, "Direct Enterprise", "Service Partner"];
const REGIONS = [PILOT_SCOPE.region, "West India", "South India", "Central Europe"];
const TYPES = [PILOT_SCOPE.quoteType, "Configured Replacement", "Project Solution"];
const EXCEPTIONS: ExceptionType[] = ["Configuration", "Pricing", "Approval", "Documentation", "Clarification", "Process Delay"];

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: () => number, values: T[]) { return values[Math.floor(random() * values.length)]; }
function clamp(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)); }
function iso(date: Date) { return date.toISOString(); }
function addHours(value: Date, hours: number) { return new Date(value.getTime() + hours * 3600000); }
function dateDaysAgo(random: () => number, maxDays = 180) { const anchor = new Date("2026-08-17T00:00:00.000Z").getTime(); return new Date(anchor - Math.floor(random() * maxDays) * 86400000 - Math.floor(random() * 86400000)); }

export function generateQuotes(count = 10000, seed = 42): SyntheticQuote[] {
  const random = mulberry32(seed);
  const rows: SyntheticQuote[] = [];
  for (let i = 0; i < count; i++) {
    const created = dateDaysAgo(random);
    const productFamily = pick(random, FAMILIES);
    const product = pick(random, PRODUCTS);
    const channel = pick(random, CHANNELS);
    const region = pick(random, REGIONS);
    const quoteType = pick(random, TYPES);
    const complexity = productFamily === PILOT_SCOPE.productFamily ? 0.12 : 0.08;
    const incompatible = random() < 0.055 + complexity;
    const missingAttributes = random() < 0.085 + (channel === "Service Partner" ? 0.04 : 0);
    const outdatedPrice = random() < 0.11 + (productFamily === "AquaPure Filtration" ? 0.04 : 0);
    const discount = clamp(Math.round((3 + random() * 15 + (channel === "Distributor Network" ? 2 : 0)) * 10) / 10, 0, 25);
    const pricingException = outdatedPrice || discount > 12 || random() < 0.035;
    const approvalRequired = discount > 12 || incompatible || pricingException;
    const approvalPending = approvalRequired && random() < 0.24;
    const approvalAge = approvalRequired ? Math.round((approvalPending ? 6 + random() * 60 : 2 + random() * 30) * 10) / 10 : 0;
    const docsMissing = random() < 0.07 + (quoteType === "Project Solution" ? 0.06 : 0);
    const clarification = missingAttributes || docsMissing ? Math.floor(random() * 3) + 1 : (random() < 0.08 ? 1 : 0);
    const reworkCount = (incompatible ? 1 + Math.floor(random() * 3) : 0) + (missingAttributes ? 1 : 0) + (docsMissing && random() < 0.55 ? 1 : 0);
    const rework = reworkCount > 0;
    const exceptionType = incompatible ? "Configuration" : missingAttributes ? "Configuration" : pricingException ? "Pricing" : approvalPending ? "Approval" : docsMissing ? "Documentation" : clarification > 0 ? "Clarification" : (random() < 0.04 ? "Process Delay" : null);
    const exceptionFlag = Boolean(exceptionType);
    const basePrice = Math.round((12000 + random() * 88000) * 100) / 100;
    const quotedPrice = Math.round(basePrice * (1 - discount / 100) * 100) / 100;
    const cycle = clamp(5 + random() * 30 + reworkCount * 7 + (approvalRequired ? approvalAge * 0.35 : 0) + (docsMissing ? 8 : 0), 2, 160);
    const requestComplete = addHours(created, 1 + random() * 4);
    const released = !approvalPending && random() < 0.965 ? addHours(requestComplete, cycle) : null;
    const quoteStatus: QuoteStatus = released ? (random() < 0.03 ? "Cancelled" : "Released") : (approvalPending ? "In Review" : "Draft");
    const converted = Boolean(released && quoteStatus === "Released" && random() < clamp(0.72 - reworkCount * 0.055 - (discount > 15 ? 0.06 : 0), 0.25, 0.9));
    const requested = addHours(released ?? addHours(requestComplete, cycle / 2), 72 + random() * 240);
    const promised = addHours(requested, 24 + random() * 72);
    const actual = converted && random() < 0.92 ? addHours(promised, Math.max(0, (random() - 0.45) * 72)) : null;
    const orderDate = converted ? addHours(released ?? requestComplete, 12 + random() * 72) : null;
    const currentPriceVersion = "2026.03";
    const priceVersion = outdatedPrice ? "2025.11" : currentPriceVersion;
    rows.push({
      quoteId: `Q-${String(100000 + i).padStart(6, "0")}`,
      createdAt: iso(created), requestCompleteAt: iso(requestComplete), releasedAt: released ? iso(released) : null,
      productFamily, product, channel, region, quoteType,
      quoteStatus, orderStatus: converted ? "Ordered" : released ? "Not Converted" : "Not Converted",
      configurationStatus: incompatible ? "Blocked" : missingAttributes ? "Needs Review" : "Valid",
      options: incompatible ? ["High Pressure", "Low Temperature Seal"] : ["Standard Seal", "Remote Monitoring"],
      compatibilityStatus: incompatible ? "Incompatible" : "Compatible",
      requiredAttributeStatus: missingAttributes ? "Missing" : "Complete",
      configurationRevisionCount: reworkCount,
      priceVersion, currentPriceVersion, basePrice, quotedPrice, discountPercentage: discount,
      pricingException, approvalRequired,
      approvalStatus: !approvalRequired ? "Not Required" : approvalPending ? "Pending" : "Approved",
      approvalCreatedAt: approvalRequired ? iso(addHours(requestComplete, 1)) : null,
      approvalCompletedAt: approvalRequired && !approvalPending ? iso(addHours(requestComplete, 1 + approvalAge)) : null,
      approvalAgeHours: approvalAge, reworkFlag: rework, reworkCount,
      customerClarificationCount: clarification, documentComplete: !docsMissing,
      exceptionFlag, exceptionType, convertedToOrder: converted, orderDate: orderDate ? iso(orderDate) : null,
      requestedDate: iso(requested), promisedDate: iso(promised), actualDate: actual ? iso(actual) : null,
    });
  }
  return rows;
}

function validReleased(rows: SyntheticQuote[]) { return rows.filter((row) => row.releasedAt && row.requestCompleteAt); }
function hoursBetween(start: string, end: string | null) { return end ? Math.max(0, (new Date(end).getTime() - new Date(start).getTime()) / 3600000) : null; }
function percentile(values: number[], p: number) { if (!values.length) return 0; const sorted = [...values].sort((a, b) => a - b); return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))]; }
function round(value: number, digits = 1) { const power = 10 ** digits; return Math.round(value * power) / power; }
const p90Cache = new WeakMap<SyntheticQuote[], number>();
function getCycleP90(rows: SyntheticQuote[]) {
  const cached = p90Cache.get(rows);
  if (cached !== undefined) return cached;
  const value = percentile(validReleased(rows).map((r) => hoursBetween(r.requestCompleteAt, r.releasedAt) ?? 0), 0.9);
  p90Cache.set(rows, value);
  return value;
}

export function getKpis(rows: SyntheticQuote[]) {
  const released = validReleased(rows);
  const cycleTimes = released.map((r) => hoursBetween(r.requestCompleteAt, r.releasedAt) ?? 0);
  const approvals = rows.filter((r) => r.approvalRequired);
  const completedApprovals = approvals.filter((r) => r.approvalCompletedAt);
    const approvedReleased = released.filter((r) => r.quoteStatus === "Released" && (!r.approvalRequired || r.approvalStatus === "Approved"));
  return {
    totalQuotes: rows.length,
    releasedQuotes: released.length,
    quoteCycleTime: round(percentile(cycleTimes, 0.5)),
    quoteCycleTimeAverage: round(cycleTimes.reduce((a, b) => a + b, 0) / Math.max(cycleTimes.length, 1)),
    quoteCycleTimeP90: round(percentile(cycleTimes, 0.9)),
    firstTimeRight: round(approvedReleased.filter((r) => !r.reworkFlag && r.customerClarificationCount === 0).length / Math.max(approvedReleased.length, 1) * 100),
    reworkRate: round(released.filter((r) => r.reworkFlag).length / Math.max(released.length, 1) * 100),
    exceptionRate: round(rows.filter((r) => r.exceptionFlag).length / Math.max(rows.length, 1) * 100),
    approvalAging: round(percentile(completedApprovals.map((r) => r.approvalAgeHours), 0.5)),
    approvalAgingP90: round(percentile(completedApprovals.map((r) => r.approvalAgeHours), 0.9)),
    conversion: round(approvedReleased.filter((r) => r.convertedToOrder).length / Math.max(approvedReleased.length, 1) * 100),
    clarifications: rows.reduce((sum, row) => sum + row.customerClarificationCount, 0),
    priceBookDefectRate: round(rows.filter((r) => r.priceVersion !== r.currentPriceVersion).length / Math.max(rows.length, 1) * 100),
  };
}

export function getQualityReport(rows: SyntheticQuote[]): QualityReport {
  const duplicateIds = rows.length - new Set(rows.map((r) => r.quoteId)).size;
  const issues = [
    { category: "Missing mandatory attributes", count: rows.filter((r) => r.requiredAttributeStatus === "Missing").length, examples: rows.filter((r) => r.requiredAttributeStatus === "Missing").slice(0, 3).map((r) => r.quoteId), correction: "Retain record and flag for completion; do not silently impute." },
    { category: "Outdated price versions", count: rows.filter((r) => r.priceVersion !== r.currentPriceVersion).length, examples: rows.filter((r) => r.priceVersion !== r.currentPriceVersion).slice(0, 3).map((r) => r.quoteId), correction: "Retain original version and expose mismatch to controls." },
    { category: "Incomplete documents", count: rows.filter((r) => !r.documentComplete).length, examples: rows.filter((r) => !r.documentComplete).slice(0, 3).map((r) => r.quoteId), correction: "Flag for document completion before release." },
    { category: "Duplicate quote IDs", count: duplicateIds, examples: [], correction: "Reject duplicates in an approved ingestion pipeline." },
  ].filter((issue) => issue.count > 0);
  const totalFields = rows.length * 22;
  const missing = rows.reduce((sum, r) => sum + [r.releasedAt, r.approvalCreatedAt, r.approvalCompletedAt, r.orderDate, r.actualDate].filter((v) => v === null).length, 0);
  const completeness = clamp(100 - missing / Math.max(totalFields, 1) * 100, 0, 100);
  const validity = clamp(100 - rows.filter((r) => r.discountPercentage < 0 || r.discountPercentage > 100 || (r.releasedAt && new Date(r.releasedAt) < new Date(r.requestCompleteAt))).length / Math.max(rows.length, 1) * 100, 0, 100);
  const consistency = clamp(100 - rows.filter((r) => r.quoteStatus === "Released" && !r.releasedAt).length / Math.max(rows.length, 1) * 100, 0, 100);
  const duplicateRate = duplicateIds / Math.max(rows.length, 1) * 100;
  const timestampQuality = clamp(100 - rows.filter((r) => r.releasedAt && new Date(r.releasedAt) < new Date(r.requestCompleteAt)).length / Math.max(rows.length, 1) * 100, 0, 100);
  return { score: round((completeness + validity + consistency + (100 - duplicateRate) + timestampQuality) / 5), completeness: round(completeness), validity: round(validity), consistency: round(consistency), duplicateRate: round(duplicateRate, 2), timestampQuality: round(timestampQuality), issueCount: issues.reduce((sum, issue) => sum + issue.count, 0), correctedCount: 0, issues };
}

type ActiveControlRule = Omit<(typeof RULE_DEFINITIONS)[number], "threshold" | "enabled"> & { threshold: number | null; enabled: boolean };
let activeRuleDefinitions: ActiveControlRule[] = RULE_DEFINITIONS.map((rule) => ({ ...rule }));

export function setActiveControlRules(rules: Array<{ controlId: string; threshold: number | null; enabled: boolean }>) {
  activeRuleDefinitions = RULE_DEFINITIONS.map((rule) => { const configured = rules.find((candidate) => candidate.controlId === rule.id); return { ...rule, threshold: configured?.threshold ?? rule.threshold, enabled: configured?.enabled ?? rule.enabled }; }) as ActiveControlRule[];
}

export function getActiveControlRules() { return activeRuleDefinitions; }

function evaluateRule(rule: ActiveControlRule, row: SyntheticQuote): ControlFinding | null {
  if (rule.id === "CFG-001" && row.compatibilityStatus === "Incompatible") return { ruleId: rule.id, ruleName: rule.name, severity: "Critical", action: "Block", evidence: `Options ${row.options.join(" + ")} are incompatible in the synthetic rule catalog.`, recommendation: "Remove the conflicting option or route to engineering review." };
  if (rule.id === "CFG-002" && row.requiredAttributeStatus === "Missing") return { ruleId: rule.id, ruleName: rule.name, severity: "Warning", action: "Flag", evidence: "One or more mandatory attributes are missing.", recommendation: "Complete the required technical attributes before release." };
  if (rule.id === "PRC-001" && row.priceVersion !== row.currentPriceVersion) return { ruleId: rule.id, ruleName: rule.name, severity: "Warning", action: "Flag", evidence: `Quote ${row.priceVersion} is older than current ${row.currentPriceVersion}.`, recommendation: "Refresh the quote against the current price book." };
  if (rule.id === "PRC-002" && row.discountPercentage > Number(rule.threshold ?? 12)) return { ruleId: rule.id, ruleName: rule.name, severity: "Warning", action: "Require Approval", evidence: `Discount ${row.discountPercentage}% exceeds configurable ${rule.threshold}% threshold.`, recommendation: "Route to the configured commercial approval path." };
  if (rule.id === "DOC-001" && !row.documentComplete) return { ruleId: rule.id, ruleName: rule.name, severity: "Warning", action: "Flag", evidence: "Required technical or commercial documentation is incomplete.", recommendation: "Attach the missing document set before release." };
  if (rule.id === "APR-001" && row.approvalRequired && row.approvalAgeHours > Number(rule.threshold ?? 24)) return { ruleId: rule.id, ruleName: rule.name, severity: "Critical", action: "Escalate", evidence: `Approval age is ${round(row.approvalAgeHours)} hours, above ${rule.threshold}-hour threshold.`, recommendation: "Escalate to the approval owner and record the decision." };
  return null;
}

export function evaluateControls(row: SyntheticQuote, rules: ReadonlyArray<ActiveControlRule> = activeRuleDefinitions): ControlFinding[] {
  return rules.filter((rule) => rule.enabled).map((rule) => evaluateRule(rule, row)).filter((finding): finding is ControlFinding => finding !== null);
}

export type ControlEvaluationEvidence = {
  quoteId: string;
  controlId: string;
  controlVersion: string;
  sourceDataVersion: string;
  evaluatedAt: string;
  evaluatedBy: "deterministic-control-engine";
  triggered: boolean;
  what: string;
  why: string;
  dataContributors: string[];
  severity: string;
  action: string;
  recommendation: string;
  threshold: number | null;
  observedValue: number | null;
  decision: "TRIGGERED" | "NOT_TRIGGERED";
};

/**
 * Provides reproducible, audit-friendly evidence for every catalog rule without
 * changing the existing control trigger semantics. Versions are synthetic
 * catalog/data identifiers, not production governance claims.
 */
export function getControlEvaluationEvidence(row: SyntheticQuote, evaluatedAt = "2026-08-17T00:00:00.000Z"): ControlEvaluationEvidence[] {
  return RULE_DEFINITIONS.map((rule) => {
    const finding = evaluateRule(rule, row);
    const triggered = finding !== null;
    return {
      quoteId: row.quoteId,
      controlId: rule.id,
      controlVersion: "synthetic-control-catalog-v1",
      sourceDataVersion: "synthetic-generator-v1",
      evaluatedAt,
      evaluatedBy: "deterministic-control-engine",
      triggered,
      what: triggered ? finding.ruleName : "No trigger",
      why: triggered ? finding.evidence : `Rule evaluated with no trigger: ${rule.description}`,
      dataContributors: triggered ? [row.quoteId, rule.id, row.createdAt] : [row.quoteId, rule.id],
      severity: triggered ? finding.severity : rule.severity,
      action: triggered ? finding.action : "No action",
      recommendation: triggered ? finding.recommendation : "No intervention indicated by this rule.",
      threshold: rule.threshold,
      observedValue: rule.id === "PRC-002" ? row.discountPercentage : rule.id === "APR-001" ? row.approvalAgeHours : null,
      decision: triggered ? "TRIGGERED" : "NOT_TRIGGERED",
    };
  });
}

export function getControls(row: SyntheticQuote): ControlFinding[] {
  return evaluateControls(row, RULE_DEFINITIONS);
}

export function getRisk(row: SyntheticQuote, rows: SyntheticQuote[]): RiskAssessment {
  const p90 = getCycleP90(rows);
  const factors: RiskAssessment["factors"] = [];
  if (row.compatibilityStatus === "Incompatible") factors.push({ label: "Configuration incompatibility", points: 28, evidence: "Incompatible option combination" });
  if (row.requiredAttributeStatus === "Missing") factors.push({ label: "Missing required attribute", points: 13, evidence: "Mandatory attribute status is Missing" });
  if (row.priceVersion !== row.currentPriceVersion) factors.push({ label: "Outdated price version", points: 18, evidence: `${row.priceVersion} vs ${row.currentPriceVersion}` });
  if (row.discountPercentage > 12) factors.push({ label: "High discount", points: 12, evidence: `${row.discountPercentage}% discount` });
  if (row.approvalRequired) factors.push({ label: "Approval required", points: 6, evidence: "Pricing/configuration exception" });
  if (row.approvalAgeHours > 24) factors.push({ label: "Approval aging", points: 12, evidence: `${round(row.approvalAgeHours)} hours` });
  if (!row.documentComplete) factors.push({ label: "Document incompleteness", points: 10, evidence: "Required documents missing" });
  if (row.reworkCount > 0) factors.push({ label: "Rework history", points: Math.min(10, row.reworkCount * 3), evidence: `${row.reworkCount} correction loop(s)` });
  if (row.customerClarificationCount > 0) factors.push({ label: "Customer clarification loop", points: Math.min(8, row.customerClarificationCount * 3), evidence: `${row.customerClarificationCount} clarification(s)` });
  const cycle = row.releasedAt ? hoursBetween(row.requestCompleteAt, row.releasedAt) ?? 0 : 0;
  if (cycle > p90 && p90 > 0) factors.push({ label: "Unusual cycle time", points: 8, evidence: `${round(cycle)} hours vs P90 ${round(p90)} hours` });
  const score = Math.min(100, factors.reduce((sum, f) => sum + f.points, 0));
  const level: RiskLevel = score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";
  return { score, level, factors, recommendation: level === "HIGH" ? "Resolve blocking configuration and pricing controls, then escalate aging approvals." : level === "MEDIUM" ? "Review the highest-contributing control findings before release." : "Monitor; no immediate high-severity intervention indicated." };
}

export function getPareto(rows: SyntheticQuote[]) {
  const counts = new Map<string, number>();
  rows.filter((r) => r.exceptionType).forEach((r) => counts.set(r.exceptionType as string, (counts.get(r.exceptionType as string) ?? 0) + 1));
  const total = Array.from(counts.values()).reduce((a, b) => a + b, 0);
  let cumulative = 0;
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([category, count]) => { const share = count / Math.max(total, 1) * 100; cumulative += share; return { category, count, share: round(share), cumulative: round(cumulative) }; });
}

export function getBreakdowns(rows: SyntheticQuote[]) {
  const group = (key: keyof SyntheticQuote) => Object.entries(rows.reduce<Record<string, { total: number; exceptions: number; rework: number }>>((acc, row) => { const value = String(row[key]); acc[value] ??= { total: 0, exceptions: 0, rework: 0 }; acc[value].total++; acc[value].exceptions += row.exceptionFlag ? 1 : 0; acc[value].rework += row.reworkFlag ? 1 : 0; return acc; }, {})).map(([label, v]) => ({ label, total: v.total, exceptionRate: round(v.exceptions / v.total * 100), reworkRate: round(v.rework / v.total * 100) })).sort((a, b) => b.exceptionRate - a.exceptionRate);
  const riskLevel = ["LOW", "MEDIUM", "HIGH"].map((label) => { const subset = rows.filter((row) => getRisk(row, rows).level === label); return { label, total: subset.length, exceptionRate: round(subset.filter((row) => row.exceptionFlag).length / Math.max(subset.length, 1) * 100), reworkRate: round(subset.filter((row) => row.reworkFlag).length / Math.max(subset.length, 1) * 100) }; });
  const timeBuckets = rows.reduce<Record<string, { total: number; exceptions: number; rework: number }>>((acc, row) => { const label = row.createdAt.slice(0, 7); acc[label] ??= { total: 0, exceptions: 0, rework: 0 }; acc[label].total++; acc[label].exceptions += row.exceptionFlag ? 1 : 0; acc[label].rework += row.reworkFlag ? 1 : 0; return acc; }, {});
  const timePeriod = Object.entries(timeBuckets).map(([label, value]) => ({ label, total: value.total, exceptionRate: round(value.exceptions / value.total * 100), reworkRate: round(value.rework / value.total * 100) })).sort((a, b) => a.label.localeCompare(b.label));
  return { productFamily: group("productFamily"), channel: group("channel"), region: group("region"), quoteType: group("quoteType"), exceptionType: group("exceptionType"), riskLevel, timePeriod };
}

export function getTrends(rows: SyntheticQuote[]) {
  const buckets = new Map<string, SyntheticQuote[]>();
  rows.forEach((row) => { const key = row.createdAt.slice(0, 7); buckets.set(key, [...(buckets.get(key) ?? []), row]); });
  return Array.from(buckets.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([period, bucket]) => ({ period, exceptionRate: round(bucket.filter((row) => row.exceptionFlag).length / Math.max(bucket.length, 1) * 100), reworkRate: round(bucket.filter((row) => row.reworkFlag).length / Math.max(bucket.length, 1) * 100), quoteCount: bucket.length }));
}

export function getPilot(rows: SyntheticQuote[]) {
  const scopeRows = rows.filter((r) => r.productFamily === PILOT_SCOPE.productFamily && r.channel === PILOT_SCOPE.channel && r.region === PILOT_SCOPE.region && r.quoteType === PILOT_SCOPE.quoteType);
  const before = getKpis(scopeRows);
  const afterRows = scopeRows.map((r) => ({ ...r, reworkFlag: r.reworkCount > 1 ? false : r.reworkFlag, reworkCount: r.reworkCount > 1 ? 0 : r.reworkCount, customerClarificationCount: r.requiredAttributeStatus === "Missing" ? 0 : r.customerClarificationCount, documentComplete: r.documentComplete || r.quoteStatus === "Released", priceVersion: r.priceVersion === r.currentPriceVersion ? r.priceVersion : r.currentPriceVersion, approvalAgeHours: r.approvalAgeHours > 24 ? 24 : r.approvalAgeHours }));
  const after = getKpis(afterRows);
  return { scope: PILOT_SCOPE, sampleSize: scopeRows.length, before, after, assumptions: ["Control intervention is applied only to synthetic records in the defined pilot slice.", "Rows with repeated rework are modeled as resolved by compatibility and required-data checks.", "Outdated price versions are refreshed before the after-state calculation.", "Approval aging is capped at the escalation threshold for the modeled after state.", "The result is simulated, reproducible, and not production performance."] };
}

export function getBusinessCase(inputs: { annualVolume: number; reworkHours: number; hourlyCost: number; expediteCost: number; marginProtection: number; implementationCost: number; maintenanceCost: number }) {
  const avoidedReworkCost = inputs.annualVolume * inputs.reworkHours * inputs.hourlyCost * 0.18;
  const avoidedExpediteCost = inputs.annualVolume * inputs.expediteCost * 0.04;
  const annualizedBenefit = avoidedReworkCost + avoidedExpediteCost + inputs.marginProtection - inputs.implementationCost - inputs.maintenanceCost;
  return { avoidedReworkCost: round(avoidedReworkCost, 0), avoidedExpediteCost: round(avoidedExpediteCost, 0), modelledMarginProtection: round(inputs.marginProtection, 0), annualizedBenefit: round(annualizedBenefit, 0), inputs, label: "MODELLED RESULT — NOT REALIZED SAVINGS" };
}

export function getAssistantAnswer(question: string, rows: SyntheticQuote[]) {
  const lower = question.toLowerCase();
  const kpis = getKpis(rows);
  const pareto = getPareto(rows);
  const top = pareto.slice(0, 3).map((p) => `${p.category} (${p.share}% of exceptions)`).join(", ");
  const highRisk = rows.map((r) => ({ row: r, risk: getRisk(r, rows) })).filter((x) => x.risk.level === "HIGH").sort((a, b) => b.risk.score - a.risk.score).slice(0, 5);
  if (lower.includes("prioritize") || lower.includes("management")) return `Deterministic recommendation: prioritize the top recurring leakage drivers—${top}. Start with compatibility and price-version controls, then address approval aging. The synthetic baseline shows ${kpis.reworkRate}% rework and ${kpis.exceptionRate}% exceptions; these are demonstration metrics only.`;
  if (lower.includes("rework")) return `Rework is ${kpis.reworkRate}% in the synthetic dataset. The largest associated drivers are ${top}. Review the Pareto and product/channel breakdown before selecting a control intervention.`;
  if (lower.includes("attention") || lower.includes("quotes")) return `The highest-priority synthetic records are ${highRisk.map((x) => `${x.row.quoteId} (${x.risk.score}/100)`).join(", ")}. Open a quote detail to inspect evidence and recommendations.`;
  if (lower.includes("leakage") || lower.includes("driver")) return `Top synthetic leakage drivers are ${top}. Contributions are calculated dynamically from exception records and should not be interpreted as actual Pentair findings.`;
  return `I can answer questions grounded in the synthetic dataset. Try asking about rework, top leakage drivers, quotes requiring attention, or management priorities.`;
}

export function getIntelligence(rows: SyntheticQuote[]) {
  const released = validReleased(rows);
  const p90 = getCycleP90(rows);
  const anomalies = released.filter((row) => (hoursBetween(row.requestCompleteAt, row.releasedAt) ?? 0) > p90).map((row) => { const observed = hoursBetween(row.requestCompleteAt, row.releasedAt) ?? 0; const deviation = observed - p90; const score = Math.min(100, Math.round(50 + deviation / Math.max(p90, 1) * 50)); return { quoteId: row.quoteId, cycleTimeHours: round(observed), baselineP90Hours: round(p90), observedValue: round(observed), deviationHours: round(deviation), anomalyScore: score, signal: "Cycle-time anomaly", dimensions: { productFamily: row.productFamily, channel: row.channel, region: row.region, quoteType: row.quoteType }, contributingFactors: [row.approvalRequired ? "Approval required" : null, row.reworkFlag ? "Rework history" : null, !row.documentComplete ? "Document incompleteness" : null].filter(Boolean), confidence: "High — deterministic comparison against the synthetic P90 baseline", evidence: `Observed cycle time ${round(observed)}h is ${round(deviation)}h above the synthetic P90 baseline of ${round(p90)}h`, recommendedAction: row.approvalRequired ? "Resolve or escalate the approval exception." : row.reworkFlag ? "Inspect repeated configuration or document rework." : "Review process-delay timestamps." }; });
  const segmentMap = new Map<string, { total: number; anomalies: number }>();
  released.forEach((row) => { const key = row.productFamily; const item = segmentMap.get(key) ?? { total: 0, anomalies: 0 }; item.total++; item.anomalies += (hoursBetween(row.requestCompleteAt, row.releasedAt) ?? 0) > p90 ? 1 : 0; segmentMap.set(key, item); });
  const segments = Array.from(segmentMap.entries()).map(([segment, value]) => ({ segment, anomalyRate: round(value.anomalies / Math.max(value.total, 1) * 100), sampleSize: value.total })).sort((a, b) => b.anomalyRate - a.anomalyRate);
  return { method: "Explainable cycle-time anomaly detection", baselineP90Hours: round(p90), anomalyCount: anomalies.length, anomalyRate: round(anomalies.length / Math.max(released.length, 1) * 100), anomalies: anomalies.slice(0, 20), segments, note: "This is a deterministic analytical signal over synthetic data, not a production prediction." };
}

export function getGroundedContext(question: string, rows: SyntheticQuote[]) {
  const kpis = getKpis(rows);
  const pareto = getPareto(rows).slice(0, 5);
  const intelligence = getIntelligence(rows);
  return JSON.stringify({ question, scope: PILOT_SCOPE, kpis, topLeakageDrivers: pareto, delayIntelligence: { method: intelligence.method, baselineP90Hours: intelligence.baselineP90Hours, anomalyRate: intelligence.anomalyRate }, evidenceBoundary: "Synthetic demonstration data only; do not claim production Pentair findings or realized savings." });
}

export function getExceptionPriority(row: SyntheticQuote, rows: SyntheticQuote[]) {
  const risk = getRisk(row, rows);
  const controls = getControls(row);
  const criticality = controls.some((control) => control.severity === "Critical") ? 25 : controls.length ? 12 : 0;
  const agePoints = Math.min(20, row.approvalAgeHours / 48 * 20);
  const exposure = Math.max(0, row.basePrice - row.quotedPrice);
  const exposurePoints = Math.min(20, exposure / 15000 * 20);
  const score = Math.min(100, Math.round(risk.score * 0.45 + criticality + agePoints + exposurePoints));
  const priority = score >= 75 ? "P0" : score >= 55 ? "P1" : score >= 30 ? "P2" : "P3";
  const recommendation = controls[0]?.recommendation ?? (row.exceptionType === "Pricing" ? "Refresh the quote against the current price book and confirm approval." : row.exceptionType === "Configuration" ? "Resolve the incompatible or incomplete configuration before release." : row.exceptionType === "Approval" ? "Escalate the approval to the responsible queue." : "Review the evidence and complete the missing process step.");
  return { priority, score, riskScore: risk.score, severity: controls.some((control) => control.severity === "Critical") ? "Critical" : controls.length ? "Warning" : "Info", financialExposureProxy: round(exposure, 0), reasons: [`Risk contributes ${Math.round(risk.score * 0.45)} points`, `Control criticality contributes ${criticality} points`, `Approval age contributes ${round(agePoints)} points`, `Discount exposure proxy contributes ${round(exposurePoints)} points`], recommendation };
}

export function getControlEffectiveness(rows: SyntheticQuote[]) {
  return RULE_DEFINITIONS.map((rule) => {
    const affectedRows = rows.filter((row) => evaluateControls(row, [rule]).length > 0);
    const exposure = affectedRows.reduce((sum, row) => sum + Math.max(0, row.basePrice - row.quotedPrice), 0);
    const preventedRate = rule.id === "CFG-001" ? 0.75 : rule.id === "APR-001" ? 0.6 : rule.id === "PRC-001" ? 0.7 : 0.55;
    return { controlId: rule.id, name: rule.name, category: rule.id.slice(0, 3), triggerCount: affectedRows.length, affectedQuotes: affectedRows.length, simulatedPreventedEvents: Math.round(affectedRows.length * preventedRate), financialExposureProxy: round(exposure, 0), affectedProductFamilies: Array.from(new Set(affectedRows.map((row) => row.productFamily))).slice(0, 4), status: rule.enabled ? "ACTIVE" : "DISABLED", note: "Prevented events and exposure are simulated proxies, not realized outcomes." };
  });
}

export function getManagementBrief(rows: SyntheticQuote[]) {
  const kpis = getKpis(rows);
  const pareto = getPareto(rows);
  const breakdowns = getBreakdowns(rows);
  const prioritized = rows.filter((row) => row.exceptionFlag).map((row) => getExceptionPriority(row, rows)).sort((a, b) => b.score - a.score);
  const topSegment = breakdowns.productFamily[0];
  return { headline: `Synthetic exception rate is ${kpis.exceptionRate}% with ${kpis.reworkRate}% rework and ${kpis.firstTimeRight}% first-time-right.`, findings: [`${pareto[0]?.category ?? "No category"} is the largest leakage category at ${pareto[0]?.share ?? 0}% of exception records.`, `${topSegment?.label ?? "The leading product family"} has the highest synthetic exception concentration at ${topSegment?.exceptionRate ?? 0}%.`, `${prioritized.filter((item) => item.priority === "P0").length} synthetic exceptions are P0 and ${prioritized.filter((item) => item.priority === "P1").length} are P1 under the explainable priority model.`], actions: ["Start with the top Pareto category and validate its control evidence.", "Review P0/P1 exception recommendations before changing thresholds.", "Use the what-if simulator to compare proposed control adoption against the baseline."], evidence: { kpis, topPareto: pareto.slice(0, 3), priorityCounts: { P0: prioritized.filter((item) => item.priority === "P0").length, P1: prioritized.filter((item) => item.priority === "P1").length, P2: prioritized.filter((item) => item.priority === "P2").length, P3: prioritized.filter((item) => item.priority === "P3").length } }, label: "GENERATED FROM SYNTHETIC / MODELLED DEMONSTRATION DATA" };
}

export function simulateScenario(rows: SyntheticQuote[], inputs: { discountThreshold: number; approvalSlaHours: number; configurationCoverage: number; requiredFieldCompliance: number; priceVersionEnforcement: number; documentCompleteness: number; controlAdoption: number }) {
  const baseline = getKpis(rows);
  const adoption = clamp(inputs.controlAdoption, 0, 1);
  let affectedVolume = 0;
  const scenarioRows = rows.map((row) => {
    const next = { ...row };
    let changed = false;
    if (next.discountPercentage > inputs.discountThreshold && adoption > 0) { next.pricingException = adoption < 1 ? next.pricingException : false; next.approvalAgeHours = Math.min(next.approvalAgeHours, inputs.approvalSlaHours); changed = true; }
    if (next.compatibilityStatus === "Incompatible" && inputs.configurationCoverage > 0) { next.compatibilityStatus = adoption >= inputs.configurationCoverage ? "Compatible" : next.compatibilityStatus; next.configurationStatus = next.compatibilityStatus === "Compatible" ? "Valid" : next.configurationStatus; changed = true; }
    if (next.requiredAttributeStatus === "Missing" && inputs.requiredFieldCompliance > 0) { next.requiredAttributeStatus = adoption >= inputs.requiredFieldCompliance ? "Complete" : next.requiredAttributeStatus; changed = true; }
    if (!next.documentComplete && inputs.documentCompleteness > 0) { next.documentComplete = adoption >= inputs.documentCompleteness; changed = true; }
    if (changed) { next.reworkCount = Math.max(0, Math.round(next.reworkCount * (1 - adoption * 0.6))); next.reworkFlag = next.reworkCount > 0; next.customerClarificationCount = Math.max(0, Math.round(next.customerClarificationCount * (1 - adoption * 0.5))); next.exceptionFlag = Boolean(next.compatibilityStatus === "Incompatible" || next.requiredAttributeStatus === "Missing" || next.pricingException || !next.documentComplete || next.customerClarificationCount > 0); affectedVolume++; }
    return next;
  });
  const proposed = getKpis(scenarioRows);
  const reproducibilityKey = JSON.stringify({ rowCount: rows.length, inputs }); return { scenarioId: `scn-${rows.length}-${Buffer.from(reproducibilityKey).toString("base64url").slice(0, 18)}`, createdBy: "demo-user", executedAt: new Date().toISOString(), calculationVersion: "scenario-v1", inputs, baseline, proposed, affectedVolume, modelledImpact: { exceptionRateDelta: round(proposed.exceptionRate - baseline.exceptionRate), reworkRateDelta: round(proposed.reworkRate - baseline.reworkRate), firstTimeRightDelta: round(proposed.firstTimeRight - baseline.firstTimeRight), approvalAgingDelta: round(proposed.approvalAging - baseline.approvalAging) }, label: "SIMULATED / MODELLED RESULT — NOT CAUSAL OR REALIZED", assumptions: ["The scenario transforms synthetic flags using explicit control-adoption assumptions.", "Affected volume is the count of synthetic rows touched by the scenario.", "No production impact or Pentair savings is inferred."], reproducibility: { adapter: "SyntheticAdapter", seed: 42, rowCount: rows.length, inputKey: reproducibilityKey, writesActualData: false } };
}


export function getLineage() {
  return [
    { metric: "Quote Cycle Time", source: "requestCompleteAt + releasedAt", transformation: "hoursBetween(start, end)", calculation: "median and P90 over valid released records", dashboard: "Quote cycle time / trend" },
    { metric: "First-Time-Right", source: "quoteStatus, approvalStatus, reworkFlag, customerClarificationCount", transformation: "approvedReleased population filter", calculation: "clean approved released quotes ÷ approved released quotes", dashboard: "First-time-right KPI" },
    { metric: "Exception Rate", source: "exceptionFlag", transformation: "synthetic control-condition evaluation", calculation: "exception records ÷ active KPI scope", dashboard: "Exception rate / trend" },
    { metric: "Quote-to-Order", source: "convertedToOrder + approvedReleased", transformation: "comparable approved/released population", calculation: "converted comparable quotes ÷ comparable quotes", dashboard: "Quote-to-order KPI" },
    { metric: "Risk Score", source: "configuration, pricing, approval, documents, rework", transformation: "weighted deterministic factors", calculation: "capped explainable point score", dashboard: "Risk badge / quote detail" },
  ];
}
