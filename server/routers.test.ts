import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { appRouter } from "./routers";
import { invokeLLM } from "./_core/llm";
import type { TrpcContext } from "./_core/context";

vi.mock("./_core/llm", () => ({ invokeLLM: vi.fn() }));

function createContext(): TrpcContext {
  return { user: undefined, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] };
}

const llmMock = vi.mocked(invokeLLM);

describe("cpq API procedures", () => {
  beforeEach(() => { vi.clearAllMocks(); delete process.env.CPQ_ENABLE_LLM; });
  afterEach(() => { delete process.env.CPQ_ENABLE_LLM; });

  it("returns overview data with scope, KPIs, Pareto, rules, and intelligence", async () => {
    const result = await appRouter.createCaller(createContext()).cpq.overview();
    expect(result.scope.label).toContain("SYNTHETIC");
    expect(result.kpis.totalQuotes).toBeGreaterThan(0);
    expect(result.kpis.totalQuotes).toBeLessThan(10000);
    expect(result.portfolioKpis.totalQuotes).toBe(10000);
    expect(result.pareto.length).toBeGreaterThan(0);
    expect(result.rules).toHaveLength(6);
    expect(result.intelligence.method).toContain("anomaly");
  });

  it("supports quote list filtering, quote detail lookup, and protected control evidence", async () => {
    const caller = appRouter.createCaller(createContext());
    const list = await caller.cpq.quotes({ search: "Q-100000", limit: 10 });
    expect(list).toHaveLength(1);
    expect(list[0]?.quoteId).toBe("Q-100000");
    const detail = await caller.cpq.quote({ quoteId: "Q-100000" });
    expect(detail?.quoteId).toBe("Q-100000");
    expect(detail?.risk).toHaveProperty("score");
    const authenticated = appRouter.createCaller({ user: { id: 1, openId: "evidence-user", email: "evidence@example.com", name: "Evidence User", loginMethod: "test", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] });
    const evidence = await authenticated.cpq.controlEvidence({ quoteId: "Q-100000" });
    expect(evidence?.syntheticOnly).toBe(true);
    expect(evidence?.evidence).toHaveLength(6);
    expect(evidence?.evidence[0]?.controlVersion).toBe("synthetic-control-catalog-v1");
  });

  it("returns configurable modelled business-case output", async () => {
    const result = await appRouter.createCaller(createContext()).cpq.businessCase({ annualVolume: 1000, reworkHours: 2, hourlyCost: 20, expediteCost: 30, marginProtection: 5000, implementationCost: 1000, maintenanceCost: 500 });
    expect(result.label).toContain("NOT REALIZED");
    expect(result.annualizedBenefit).toBeDefined();
  });

  it("uses the deterministic assistant fallback unless LLM is explicitly enabled", async () => {
    const result = await appRouter.createCaller(createContext()).cpq.assistant({ question: "What are the top leakage drivers?" });
    expect(result.grounded).toBe(true);
    expect(result.fallback).toBe(true);
    expect(result.answer).toContain("synthetic");
    expect(llmMock).not.toHaveBeenCalled();
  });

  it("returns a grounded LLM answer when the optional path succeeds", async () => {
    process.env.CPQ_ENABLE_LLM = "true";
    process.env.BUILT_IN_FORGE_API_KEY = "test-key";
    process.env.BUILT_IN_FORGE_API_URL = "https://example.invalid";
    llmMock.mockResolvedValueOnce({ choices: [{ message: { content: "Grounded synthetic answer" } }] } as any);
    const result = await appRouter.createCaller(createContext()).cpq.assistant({ question: "Prioritize" });
    expect(result.answer).toBe("Grounded synthetic answer");
    expect(result.fallback).toBe(false);
  });

  it("grounds configuration-aware fallback answers with version, threshold, observation, and decision", async () => {
    const authenticated = appRouter.createCaller({ user: { id: 7, openId: "config-ai-user", email: "config-ai@example.com", name: "Config AI User", loginMethod: "test", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] });
    const result = await authenticated.cpq.assistantSecure({ question: "Why was this quote flagged by the active configuration rule?" });
    expect(result.grounded).toBe(true);
    expect(result.fallback).toBe(true);
    expect(result.answer).toContain("Synthetic configuration evidence");
    expect(result.answer).toContain("version");
    expect(result.answer).toContain("threshold");
    expect(result.answer).toContain("deterministic control decision");
    expect(result.evidence.configurationEvidence?.length).toBeGreaterThan(0);
  });

  it("rejects configuration-aware assistant retrieval without authentication", async () => {
    await expect(appRouter.createCaller(createContext()).cpq.assistantSecure({ question: "Explain the active rule" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("falls back when the optional LLM path throws", async () => {
    process.env.CPQ_ENABLE_LLM = "true";
    process.env.BUILT_IN_FORGE_API_KEY = "test-key";
    process.env.BUILT_IN_FORGE_API_URL = "https://example.invalid";
    llmMock.mockRejectedValueOnce(new Error("simulated provider outage"));
    const result = await appRouter.createCaller(createContext()).cpq.assistant({ question: "What are the top leakage drivers?" });
    expect(result.fallback).toBe(true);
    expect(result.answer).toContain("synthetic");
  });
});


it("exposes Phase 2 decision-support evidence and a reproducible scenario", async () => {
  const caller = appRouter.createCaller(createContext());
  const overview = await caller.cpq.overview();
  expect(overview.managementBrief.label).toContain("SYNTHETIC");
  expect(overview.controlEffectiveness).toHaveLength(6);
  expect(overview.lineage.length).toBeGreaterThan(3);
  const inputs = { discountThreshold: 12, approvalSlaHours: 24, configurationCoverage: 0.8, requiredFieldCompliance: 0.8, priceVersionEnforcement: 0.8, documentCompleteness: 0.8, controlAdoption: 0.8 };
  const scenario = await caller.cpq.scenario(inputs);
  expect(scenario.label).toContain("SIMULATED");
  expect(scenario.baseline.totalQuotes).toBeGreaterThan(0);
});


it("enforces Configure mutation permissions and governed lifecycle", async () => {
  const unauthenticated = appRouter.createCaller(createContext());
  await expect(unauthenticated.cpq.configureCommit({ controlId: "PRC-002", threshold: 10, enabled: true })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  const analyst = appRouter.createCaller({ user: { id: 2, openId: "configure-analyst", email: "analyst@example.com", name: "Analyst", loginMethod: "test", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] });
  await expect(analyst.cpq.configureCommit({ controlId: "PRC-002", threshold: 10, enabled: true })).rejects.toMatchObject({ code: "FORBIDDEN" });
  await expect(analyst.cpq.configureActivate({ controlId: "PRC-002" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  const admin = appRouter.createCaller({ user: { id: 3, openId: "configure-admin", email: "admin@example.com", name: "Admin", loginMethod: "test", role: "admin", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] });
  const draft = await admin.cpq.configureCommit({ controlId: "PRC-002", threshold: 10, enabled: true });
  expect(draft.version.lifecycle).toBe("DRAFT");
  const testing = await admin.cpq.configureSubmit({ controlId: "PRC-002" });
  expect(testing.version.lifecycle).toBe("TESTING");
  const active = await admin.cpq.configureActivate({ controlId: "PRC-002" });
  expect(active.version.lifecycle).toBe("ACTIVE");
  const summary = await appRouter.createCaller(createContext()).cpq.configureSummary();
  expect(summary.history.some((entry) => entry.controlId === "PRC-002" && entry.lifecycle === "ACTIVE")).toBe(true);
});

it("enforces authentication and permission at the production API boundary", async () => {
  const unauthenticated = appRouter.createCaller(createContext());
  await expect(unauthenticated.production.readiness()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  const authenticated = appRouter.createCaller({ user: { id: 1, openId: "phase3-user", email: "user@example.com", name: "Phase 3 User", loginMethod: "test", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] });
  const status = await authenticated.production.readiness();
  expect(status.permissionsBoundary).toBe("API-enforced");
  const adapter = await authenticated.production.adapterPreview();
  expect(adapter.status).toBe("SUCCEEDED");
});
