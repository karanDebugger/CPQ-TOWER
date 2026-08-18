export type SyntheticConfiguration = {
  configurationId: string;
  productFamily: string;
  pumpModel: string;
  capacityGpm: number | null;
  material: string;
  motorSpec: string;
  efficiencyClass: string;
  accessories: string[];
  serviceOption: string;
  warrantyYears: number | null;
};

export type ConfigurationState = "VALID" | "WARNING" | "INVALID" | "INCOMPLETE";

export type ConfigurationValidation = {
  valid: boolean;
  state: ConfigurationState;
  completeness: number;
  errors: string[];
  warnings: string[];
  dependencies: string[];
};

export type ConfigurationAuditEvent = {
  eventId: string;
  configurationId: string;
  actor: string;
  role: string;
  field: string;
  previousValue: string;
  newValue: string;
  occurredAt: string;
  syntheticOnly: true;
};

export const SYNTHETIC_CONFIGURATION_DEFAULTS: SyntheticConfiguration = {
  configurationId: "CFG-DEMO-001",
  productFamily: "AquaCore Commercial Pumping",
  pumpModel: "AquaCore 120",
  capacityGpm: 120,
  material: "Stainless steel",
  motorSpec: "5.5 kW",
  efficiencyClass: "IE4",
  accessories: ["Base plate"],
  serviceOption: "Standard service",
  warrantyYears: 3,
};

export const SYNTHETIC_CONFIGURATION_OPTIONS = {
  pumpModel: ["AquaCore 40", "AquaCore 80", "AquaCore 120", "AquaCore 160"],
  capacityGpm: [40, 80, 120, 160, 450, 600],
  material: ["Cast iron", "Stainless steel", "Duplex stainless"],
  motorSpec: ["1.5 kW", "3.0 kW", "5.5 kW", "11 kW", "18.5 kW"],
  efficiencyClass: ["IE3", "IE4", "IE5"],
  accessories: ["Base plate", "Telemetry kit", "Variable frequency drive", "Spare seal kit"],
  serviceOption: ["Standard service", "Preventive service", "Remote monitoring"],
  warrantyYears: [1, 3, 5, 10],
} as const;

export function configurationSignature(configuration: SyntheticConfiguration) {
  return JSON.stringify({ ...configuration, accessories: [...configuration.accessories].sort() });
}

export function validateSyntheticConfiguration(configuration: SyntheticConfiguration): ConfigurationValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const dependencies: string[] = [];
  const required = [
    ["Pump model", configuration.pumpModel],
    ["Capacity", configuration.capacityGpm],
    ["Material", configuration.material],
    ["Motor specification", configuration.motorSpec],
    ["Efficiency class", configuration.efficiencyClass],
    ["Service option", configuration.serviceOption],
    ["Warranty", configuration.warrantyYears],
  ] as const;
  const missing = required.filter(([, value]) => value === null || value === "" || value === undefined).map(([label]) => label);
  if (missing.length) errors.push(`Missing required configuration: ${missing.join(", ")}.`);
  if (configuration.material === "Cast iron" && configuration.efficiencyClass === "IE5") errors.push("Cast iron material is incompatible with the IE5 efficiency class in the synthetic rule catalog.");
  if (configuration.serviceOption === "Remote monitoring" && !configuration.accessories.includes("Telemetry kit")) {
    errors.push("Remote monitoring requires the Telemetry kit accessory.");
    dependencies.push("Service option → Telemetry kit");
  }
  if ((configuration.capacityGpm ?? 0) >= 450 && configuration.motorSpec === "1.5 kW") errors.push("Capacity at or above 450 GPM requires a motor specification greater than 1.5 kW.");
  if (configuration.warrantyYears === 10 && configuration.serviceOption === "Standard service") warnings.push("A 10-year warranty with Standard service is a synthetic review warning; Preventive service is recommended.");
  if (configuration.accessories.includes("Variable frequency drive") && (configuration.capacityGpm ?? 0) < 80) warnings.push("Variable frequency drive is allowed but may be oversized for this synthetic capacity.");
  const completed = required.filter(([, value]) => value !== null && value !== "" && value !== undefined).length;
  const completeness = Math.round(completed / required.length * 100);
  const state: ConfigurationState = completeness < 100 ? "INCOMPLETE" : errors.length ? "INVALID" : warnings.length ? "WARNING" : "VALID";
  return { valid: errors.length === 0 && completeness === 100, state, completeness, errors, warnings, dependencies };
}

function stableHash(value: string) {
  return Array.from(value).reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 7).toString(16).toUpperCase().slice(0, 8);
}

export function getSyntheticPricingBreakdown(configuration: SyntheticConfiguration) {
  const basePrice = (configuration.capacityGpm ?? 0) * 42;
  const materialFactor = configuration.material === "Duplex stainless" ? 1.35 : configuration.material === "Stainless steel" ? 1.18 : 1;
  const motorFactor = configuration.motorSpec === "18.5 kW" ? 1.3 : configuration.motorSpec === "11 kW" ? 1.18 : 1;
  const materialAdjustment = basePrice * (materialFactor - 1);
  const motorAdjustment = basePrice * materialFactor * (motorFactor - 1);
  const accessoryAdjustment = configuration.accessories.length * 275;
  const round = (value: number) => Math.round(value * 100) / 100;
  return {
    basePrice: round(basePrice),
    materialAdjustment: round(materialAdjustment),
    motorAdjustment: round(motorAdjustment),
    accessoryAdjustment: round(accessoryAdjustment),
    finalPrice: round(basePrice + materialAdjustment + motorAdjustment + accessoryAdjustment),
    pricedFields: ["Capacity (GPM)", "Material", "Motor specification", "Accessories"],
    nonPricedFields: ["Efficiency class", "Service option", "Warranty"],
  } as const;
}

export function buildSyntheticPricingHandoff(configuration: SyntheticConfiguration) {
  const validation = validateSyntheticConfiguration(configuration);
  if (!validation.valid) return { ok: false as const, validation, configurationId: configuration.configurationId, handoffId: null, quoteId: null, pricedAmount: null, downstreamState: "BLOCKED" as const };
  const pricing = getSyntheticPricingBreakdown(configuration);
  const signature = stableHash(configurationSignature(configuration));
  return { ok: true as const, validation, configurationId: configuration.configurationId, handoffId: `HANDOFF-${signature}`, quoteId: `SYN-Q-${signature}`, pricedAmount: pricing.finalPrice, downstreamState: "READY_FOR_APPROVAL" as const };
}

export function createConfigurationAuditEvent(configurationId: string, actor: string, role: string, field: string, previousValue: unknown, newValue: unknown, occurredAt = "2026-08-18T00:00:00.000Z"): ConfigurationAuditEvent {
  return { eventId: `CFG-EVT-${stableHash(`${configurationId}|${field}|${occurredAt}`)}`, configurationId, actor, role, field, previousValue: String(previousValue ?? "—"), newValue: String(newValue ?? "—"), occurredAt, syntheticOnly: true };
}

export function getConfigurationAdvisory(validation: ConfigurationValidation) {
  if (validation.valid && validation.warnings.length === 0) return "Synthetic advisory: configuration passes deterministic validation; no alternative is required.";
  if (validation.errors.length) return `Synthetic advisory: resolve ${validation.errors.length} deterministic configuration issue${validation.errors.length === 1 ? "" : "s"} before sending to pricing. The assistant does not mutate configuration.`;
  return "Synthetic advisory: review the warning before handoff. The assistant does not mutate configuration.";
}
