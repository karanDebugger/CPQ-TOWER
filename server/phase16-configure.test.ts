import { describe, expect, it } from "vitest";
import { SYNTHETIC_CONFIGURATION_DEFAULTS, buildSyntheticPricingHandoff, configurationSignature, createConfigurationAuditEvent, getConfigurationAdvisory, getSyntheticPricingBreakdown, validateSyntheticConfiguration } from "@shared/phase16-configure";

const defaults = SYNTHETIC_CONFIGURATION_DEFAULTS;

describe("Phase 16 synthetic Configure workflow", () => {
  it("accepts the default synthetic configuration", () => {
    const result = validateSyntheticConfiguration(defaults);
    expect(result.valid).toBe(true);
    expect(result.state).toBe("VALID");
    expect(result.completeness).toBe(100);
    expect(result.errors).toEqual([]);
  });

  it("blocks missing required configuration", () => {
    const result = validateSyntheticConfiguration({ ...defaults, capacityGpm: null, warrantyYears: null });
    expect(result.valid).toBe(false);
    expect(result.state).toBe("INCOMPLETE");
    expect(result.errors.join(" ")).toContain("Capacity");
    expect(result.errors.join(" ")).toContain("Warranty");
  });

  it("detects incompatible synthetic options", () => {
    const result = validateSyntheticConfiguration({ ...defaults, material: "Cast iron", efficiencyClass: "IE5" });
    expect(result.valid).toBe(false);
    expect(result.state).toBe("INVALID");
    expect(result.errors[0]).toContain("incompatible");
  });

  it("detects missing dependencies", () => {
    const result = validateSyntheticConfiguration({ ...defaults, serviceOption: "Remote monitoring", accessories: [] });
    expect(result.valid).toBe(false);
    expect(result.dependencies).toContain("Service option → Telemetry kit");
  });

  it("classifies a warning without blocking a complete configuration", () => {
    const result = validateSyntheticConfiguration({ ...defaults, warrantyYears: 10, serviceOption: "Standard service" });
    expect(result.valid).toBe(true);
    expect(result.state).toBe("WARNING");
    expect(result.warnings[0]).toContain("10-year warranty");
  });

  it("creates a deterministic pricing breakdown and responds to priced option changes", () => {
    const base = getSyntheticPricingBreakdown(defaults);
    const changed = getSyntheticPricingBreakdown({ ...defaults, material: "Duplex stainless", motorSpec: "11 kW", accessories: [...defaults.accessories, "Telemetry kit"] });
    expect(base.finalPrice).toBeGreaterThan(base.basePrice);
    expect(changed.finalPrice).toBeGreaterThan(base.finalPrice);
    expect(changed.pricedFields).toContain("Material");
    expect(changed.nonPricedFields).toContain("Warranty");
  });

  it("creates a deterministic successful pricing handoff", () => {
    const first = buildSyntheticPricingHandoff(defaults);
    const second = buildSyntheticPricingHandoff(defaults);
    expect(first).toEqual(second);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.quoteId).toMatch(/^SYN-Q-/);
      expect(first.downstreamState).toBe("READY_FOR_APPROVAL");
      expect(first.pricedAmount).toBeGreaterThan(0);
    }
  });

  it("blocks pricing handoff when configuration is invalid", () => {
    const result = buildSyntheticPricingHandoff({ ...defaults, serviceOption: "Remote monitoring", accessories: [] });
    expect(result.ok).toBe(false);
    expect(result.downstreamState).toBe("BLOCKED");
    expect(result.quoteId).toBeNull();
  });

  it("makes reset and material-change invalidation observable through signatures", () => {
    const changed = { ...defaults, motorSpec: "11 kW" };
    expect(configurationSignature(changed)).not.toBe(configurationSignature(defaults));
    expect(configurationSignature({ ...defaults, accessories: [...defaults.accessories].reverse() })).toBe(configurationSignature(defaults));
  });

  it("creates synthetic governance events without production identity claims", () => {
    const event = createConfigurationAuditEvent(defaults.configurationId, "synthetic-admin", "Admin", "motorSpec", "5.5 kW", "11 kW");
    expect(event).toEqual(expect.objectContaining({ configurationId: defaults.configurationId, actor: "synthetic-admin", role: "Admin", field: "motorSpec", previousValue: "5.5 kW", newValue: "11 kW", syntheticOnly: true }));
    expect(event.eventId).toMatch(/^CFG-EVT-/);
  });

  it("keeps advisory AI non-mutating and explicit", () => {
    const before = configurationSignature(defaults);
    const advisory = getConfigurationAdvisory(validateSyntheticConfiguration({ ...defaults, serviceOption: "Remote monitoring", accessories: [] }));
    expect(advisory).toContain("does not mutate");
    expect(configurationSignature(defaults)).toBe(before);
  });
});
