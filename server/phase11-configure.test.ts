import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIGURE_RULES, configureAuditSummary, createConfigureVersion, previewConfigureChange, validateConfigureInput } from "@shared/phase11";
import { evaluateControls, generateQuotes } from "./cpq-engine";
import { RULE_DEFINITIONS } from "@shared/cpq";
import { transitionControl } from "./production/control-governance";

describe("Phase 11 Configure contracts", () => {
  it("rejects unsupported or invalid thresholds", () => {
    expect(validateConfigureInput({ controlId: "PRC-002", threshold: -1, enabled: true }).valid).toBe(false);
    expect(validateConfigureInput({ controlId: "CFG-001", threshold: 10, enabled: true }).errors).toContain("Configuration compatibility does not support a numeric threshold.");
    expect(validateConfigureInput({ controlId: "PRC-002", threshold: 10, enabled: true }).valid).toBe(true);
  });

  it("previews deterministic synthetic impact without changing the current rule", () => {
    const current = DEFAULT_CONFIGURE_RULES.find((rule) => rule.controlId === "PRC-002")!;
    const preview = previewConfigureChange(current, { controlId: "PRC-002", threshold: 10, enabled: true }, 27);
    expect(preview.valid).toBe(true);
    expect(preview.current.threshold).toBe(12);
    expect(preview.affectedQuoteCount).toBe(27);
    expect(preview.additionalApprovals).toBe(27);
  });

  it("changes deterministic control behavior when the threshold changes", () => {
    const row = generateQuotes(10000, 42).find((quote) => quote.discountPercentage > 10 && quote.discountPercentage <= 12)!;
    expect(row).toBeDefined();
    const proposedRules = RULE_DEFINITIONS.map((rule) => rule.id === "PRC-002" ? { ...rule, threshold: 10 } : rule);
    expect(evaluateControls(row, RULE_DEFINITIONS).some((finding) => finding.ruleId === "PRC-002")).toBe(false);
    expect(evaluateControls(row, proposedRules).some((finding) => finding.ruleId === "PRC-002")).toBe(true);
  });

  it("preserves lifecycle approval boundaries", () => {
    const current = DEFAULT_CONFIGURE_RULES.find((rule) => rule.controlId === "PRC-002")!;
    const version = createConfigureVersion(current, { controlId: current.controlId, threshold: current.threshold, enabled: current.enabled }, "synthetic-admin");
    expect(transitionControl(version, "TESTING", { id: "synthetic-admin" }).lifecycle).toBe("TESTING");
    expect(() => transitionControl({ ...version, lifecycle: "PENDING_APPROVAL" }, "ACTIVE", { id: "synthetic-admin" })).toThrow("Only an approved pending version");
    expect(transitionControl({ ...version, lifecycle: "PENDING_APPROVAL" }, "ACTIVE", { id: "synthetic-approver", approved: true }).lifecycle).toBe("ACTIVE");
  });

  it("creates a new governed draft and append-only audit summary", () => {
    const current = DEFAULT_CONFIGURE_RULES.find((rule) => rule.controlId === "PRC-002")!;
    const next = createConfigureVersion(current, { controlId: "PRC-002", threshold: 10, enabled: true }, "synthetic-admin");
    expect(next.version).toBe(2);
    expect(next.lifecycle).toBe("DRAFT");
    expect(next.threshold).toBe(10);
    expect(configureAuditSummary(current, next)).toMatchObject({ action: "VERSION_CREATED", previousVersion: 1, newVersion: 2 });
  });
});
