import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { permissionProcedure, publicProcedure, router } from "./_core/trpc";
import { getAssistantAnswer, getBreakdowns, getBusinessCase, getControlEffectiveness, getControlEvaluationEvidence, getControls, getExceptionPriority, getGroundedContext, getIntelligence, getKpis, getLineage, getManagementBrief, getPareto, getPilot, getQualityReport, getRisk, getTrends, generateQuotes, simulateScenario } from "./cpq-engine";
import { invokeLLM } from "./_core/llm";
import { PILOT_SCOPE, RULE_DEFINITIONS } from "@shared/cpq";
import { z } from "zod";
import { SyntheticAdapter, validateCanonicalQuotes } from "./production/adapters";
import { createIngestionJob } from "./production/ingestion";
import { createNextControlVersion } from "./production/control-governance";
import { authorizedGrounding, refuseUnauthorized, safeTelemetry, validateAiOutput } from "./production/ai-governance";
import { persistAiTelemetry, persistControlVersion, persistExceptionTransition, persistIngestionJob, updateIngestionJob } from "./db";
import { metrics } from "./production/observability";

const quotes = generateQuotes(10000, 42);
const scopeQuotes = quotes.filter((row) => row.productFamily === PILOT_SCOPE.productFamily && row.channel === PILOT_SCOPE.channel && row.region === PILOT_SCOPE.region && row.quoteType === PILOT_SCOPE.quoteType);

export const appRouter = router({
  system: systemRouter,
  production: router({
    readiness: permissionProcedure("view:analytics").query(({ ctx }) => ({ ok: true, enterpriseRole: ctx.user.role === "admin" ? "Administrator" : "CPQ Analyst", permissionsBoundary: "API-enforced", syntheticOnly: true })),
    adapterPreview: permissionProcedure("view:analytics").query(async () => { const rows = await new SyntheticAdapter(100, 42).fetch("batch"); return validateCanonicalQuotes(rows, "preview"); }),
    ingestionPlan: permissionProcedure("view:analytics").input(z.object({ source: z.string().min(1).max(64), mode: z.enum(["batch", "incremental"]), idempotencyKey: z.string().min(8).max(160), sourceCheckpoint: z.string().max(255).nullable().optional() })).mutation(async ({ input }) => persistIngestionJob(createIngestionJob(input))),
    ingestionUpdate: permissionProcedure("manage:ingestion").input(z.object({ runId: z.string().min(1), state: z.enum(["RECEIVED", "VALIDATING", "VALIDATED", "PROCESSING", "RETRYING", "COMPLETED", "FAILED"]).optional(), attempt: z.number().int().nonnegative().optional(), received: z.number().int().nonnegative().optional(), accepted: z.number().int().nonnegative().optional(), rejected: z.number().int().nonnegative().optional(), qualityScore: z.number().int().min(0).max(100).nullable().optional(), sourceCheckpoint: z.string().max(255).nullable().optional(), error: z.string().max(1000).nullable().optional() })).mutation(({ input }) => { const { runId, ...patch } = input; return updateIngestionJob(runId, patch); }),
    metrics: permissionProcedure("view:analytics").query(() => metrics.snapshot()),
    controlVersionPreview: permissionProcedure("manage:controls").input(z.object({ controlId: z.string(), definition: z.string(), threshold: z.number().nullable(), severity: z.string(), owner: z.string(), rationale: z.string() })).query(({ input, ctx }) => createNextControlVersion({ controlId: input.controlId, versionId: `${input.controlId}-v1`, version: 0, lifecycle: "DRAFT", definition: "", threshold: null, severity: input.severity, owner: input.owner, rationale: "", effectiveAt: null, reviewAt: null, createdAt: new Date().toISOString(), createdBy: ctx.user.openId, approvedAt: null, approvedBy: null }, { ...input, createdBy: ctx.user.openId })),
    controlVersionPersist: permissionProcedure("manage:controls").input(z.object({ controlId: z.string(), versionId: z.string(), version: z.number().int().positive(), lifecycle: z.enum(["DRAFT", "TESTING", "PENDING_APPROVAL", "ACTIVE", "SUSPENDED", "RETIRED"]), definition: z.string().min(1), threshold: z.number().nullable(), severity: z.string(), owner: z.string(), rationale: z.string(), effectiveAt: z.string().nullable(), reviewAt: z.string().nullable(), approvedAt: z.string().nullable(), approvedBy: z.string().nullable() })).mutation(({ input, ctx }) => persistControlVersion({ ...input, createdAt: new Date().toISOString(), createdBy: ctx.user.openId })),
    exceptionTransition: permissionProcedure("manage:exceptions").input(z.object({ externalId: z.string(), quoteId: z.string(), from: z.enum(["OPEN", "TRIAGED", "ASSIGNED", "IN_REVIEW", "ACTION_REQUIRED", "RESOLVED", "CLOSED"]), to: z.enum(["OPEN", "TRIAGED", "ASSIGNED", "IN_REVIEW", "ACTION_REQUIRED", "RESOLVED", "CLOSED"]), reason: z.string().min(3), correlationId: z.string().min(8) })).mutation(({ input, ctx }) => persistExceptionTransition({ ...input, actorId: ctx.user.openId })),
  }),
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  cpq: router({
    overview: publicProcedure.query(() => ({
      scope: PILOT_SCOPE,
      kpis: getKpis(scopeQuotes),
      portfolioKpis: getKpis(quotes),
      quality: getQualityReport(scopeQuotes),
      pareto: getPareto(scopeQuotes),
      trends: getTrends(scopeQuotes),
      breakdowns: getBreakdowns(scopeQuotes),
      pilot: getPilot(quotes),
      rules: RULE_DEFINITIONS,
      intelligence: getIntelligence(scopeQuotes),
      riskDistribution: ["LOW", "MEDIUM", "HIGH"].map((level) => ({ level, count: scopeQuotes.filter((row) => getRisk(row, scopeQuotes).level === level).length })),
      recentExceptions: scopeQuotes.filter((row) => row.exceptionFlag).slice(0, 12).map((row) => ({ ...row, exceptionAgeHours: row.approvalRequired ? row.approvalAgeHours : Math.max(0, Math.round((Date.now() - new Date(row.createdAt).getTime()) / 3600000)), owner: row.approvalRequired ? "Commercial approval queue" : "CPQ operations queue", status: row.approvalStatus === "Pending" ? "Open" : row.compatibilityStatus === "Incompatible" ? "Blocked" : "Under Review", priority: getExceptionPriority(row, scopeQuotes), risk: getRisk(row, scopeQuotes), controls: getControls(row) })),
      managementBrief: getManagementBrief(scopeQuotes),
      controlEffectiveness: getControlEffectiveness(scopeQuotes),
      lineage: getLineage(),
    })),
    quotes: publicProcedure.input(z.object({ search: z.string().optional(), dateFrom: z.string().optional(), dateTo: z.string().optional(), productFamily: z.string().optional(), channel: z.string().optional(), region: z.string().optional(), quoteType: z.string().optional(), quoteStatus: z.string().optional(), configurationStatus: z.string().optional(), risk: z.string().optional(), exceptionType: z.string().optional(), approvalStatus: z.string().optional(), orderStatus: z.string().optional(), limit: z.number().min(10).max(100).default(50) }).optional()).query(({ input }) => {
      const filtered = quotes.filter((row) => {
        const risk = getRisk(row, quotes);
        return (!input?.search || `${row.quoteId} ${row.product} ${row.productFamily}`.toLowerCase().includes(input.search.toLowerCase())) && (!input?.dateFrom || row.createdAt.slice(0, 10) >= input.dateFrom) && (!input?.dateTo || row.createdAt.slice(0, 10) <= input.dateTo) && (!input?.productFamily || row.productFamily === input.productFamily) && (!input?.channel || row.channel === input.channel) && (!input?.region || row.region === input.region) && (!input?.quoteType || row.quoteType === input.quoteType) && (!input?.quoteStatus || row.quoteStatus === input.quoteStatus) && (!input?.configurationStatus || row.configurationStatus === input.configurationStatus) && (!input?.risk || risk.level === input.risk) && (!input?.exceptionType || row.exceptionType === input.exceptionType) && (!input?.approvalStatus || row.approvalStatus === input.approvalStatus) && (!input?.orderStatus || row.orderStatus === input.orderStatus);
      });
      return filtered.slice(0, input?.limit ?? 50).map((row) => ({ ...row, cycleTimeHours: row.releasedAt ? Math.round(((new Date(row.releasedAt).getTime() - new Date(row.requestCompleteAt).getTime()) / 3600000) * 10) / 10 : null, risk: getRisk(row, quotes), controls: getControls(row) }));
    }),
    quotePage: publicProcedure.input(z.object({ search: z.string().optional(), dateFrom: z.string().optional(), dateTo: z.string().optional(), productFamily: z.string().optional(), channel: z.string().optional(), region: z.string().optional(), quoteType: z.string().optional(), quoteStatus: z.string().optional(), configurationStatus: z.string().optional(), risk: z.string().optional(), exceptionType: z.string().optional(), approvalStatus: z.string().optional(), orderStatus: z.string().optional(), page: z.number().int().min(1).default(1), pageSize: z.number().int().min(10).max(100).default(50), sort: z.enum(["createdAt", "risk", "quotedPrice"]).default("createdAt"), direction: z.enum(["asc", "desc"]).default("desc") })).query(({ input }) => { const filtered = quotes.filter((row) => { const risk = getRisk(row, quotes); return (!input.search || `${row.quoteId} ${row.product} ${row.productFamily}`.toLowerCase().includes(input.search.toLowerCase())) && (!input.dateFrom || row.createdAt.slice(0, 10) >= input.dateFrom) && (!input.dateTo || row.createdAt.slice(0, 10) <= input.dateTo) && (!input.productFamily || row.productFamily === input.productFamily) && (!input.channel || row.channel === input.channel) && (!input.region || row.region === input.region) && (!input.quoteType || row.quoteType === input.quoteType) && (!input.quoteStatus || row.quoteStatus === input.quoteStatus) && (!input.configurationStatus || row.configurationStatus === input.configurationStatus) && (!input.risk || risk.level === input.risk) && (!input.exceptionType || row.exceptionType === input.exceptionType) && (!input.approvalStatus || row.approvalStatus === input.approvalStatus) && (!input.orderStatus || row.orderStatus === input.orderStatus); }); const sorted = [...filtered].sort((a, b) => { const av = input.sort === "risk" ? getRisk(a, quotes).score : input.sort === "quotedPrice" ? a.quotedPrice : a.createdAt; const bv = input.sort === "risk" ? getRisk(b, quotes).score : input.sort === "quotedPrice" ? b.quotedPrice : b.createdAt; const comparison = av < bv ? -1 : av > bv ? 1 : 0; return input.direction === "asc" ? comparison : -comparison; }); const start = (input.page - 1) * input.pageSize; return { rows: sorted.slice(start, start + input.pageSize).map((row) => ({ ...row, cycleTimeHours: row.releasedAt ? Math.round(((new Date(row.releasedAt).getTime() - new Date(row.requestCompleteAt).getTime()) / 3600000) * 10) / 10 : null, risk: getRisk(row, quotes), controls: getControls(row) })), total: sorted.length, page: input.page, pageSize: input.pageSize, pageCount: Math.max(1, Math.ceil(sorted.length / input.pageSize)), sort: input.sort, direction: input.direction, serverBacked: true as const }; }),
    quote: publicProcedure.input(z.object({ quoteId: z.string() })).query(({ input }) => {
      const row = quotes.find((quote) => quote.quoteId === input.quoteId);
      if (!row) return null;
      return { ...row, risk: getRisk(row, quotes), controls: getControls(row) };
    }),
    controlEvidence: permissionProcedure("view:quote").input(z.object({ quoteId: z.string().min(1) })).query(({ input }) => {
      const row = quotes.find((quote) => quote.quoteId === input.quoteId);
      if (!row) return null;
      return { quoteId: row.quoteId, syntheticOnly: true as const, evidence: getControlEvaluationEvidence(row) };
    }),
    pilot: publicProcedure.query(() => getPilot(quotes)),
    scenario: publicProcedure.input(z.object({ discountThreshold: z.number(), approvalSlaHours: z.number(), configurationCoverage: z.number(), requiredFieldCompliance: z.number(), priceVersionEnforcement: z.number(), documentCompleteness: z.number(), controlAdoption: z.number() })).query(({ input }) => simulateScenario(scopeQuotes, input)),
    businessCase: publicProcedure.input(z.object({ annualVolume: z.number(), reworkHours: z.number(), hourlyCost: z.number(), expediteCost: z.number(), marginProtection: z.number(), implementationCost: z.number(), maintenanceCost: z.number() })).query(({ input }) => getBusinessCase(input)),
    assistantSecure: permissionProcedure("view:analytics").input(z.object({ question: z.string().min(1) })).mutation(async ({ input, ctx }) => { const requestId = `ai-${Date.now()}-${ctx.user.openId}`; const role = ctx.user.role === "admin" ? "Administrator" as const : "CPQ Analyst" as const; const grounding = authorizedGrounding(role, "view:analytics", { source: "synthetic-cpq-analytics", quoteIds: scopeQuotes.map((row) => row.quoteId).slice(0, 200), fields: ["kpis", "pareto", "lineage", "exceptionEvidence"] }); if (!grounding) return refuseUnauthorized(role, "view:analytics"); const started = Date.now(); const fallback = async () => { const result = { answer: getAssistantAnswer(input.question, scopeQuotes), grounded: true, fallback: true as const, evidence: grounding, telemetry: safeTelemetry({ requestId, userId: ctx.user.openId, role, promptVersion: "cpq-grounded-v2", model: "deterministic-fallback", latencyMs: Date.now() - started, tokenUsage: null, estimatedCost: 0, toolCalls: [], retrievalSources: [grounding.source], fallbackUsed: true, outcome: "SUCCESS" as const, createdAt: new Date().toISOString() }) }; await persistAiTelemetry(result.telemetry); return result; }; if (process.env.CPQ_ENABLE_LLM !== "true" || !process.env.BUILT_IN_FORGE_API_KEY || !process.env.BUILT_IN_FORGE_API_URL) return fallback(); try { const response = await invokeLLM({ messages: [{ role: "system", content: "You are a concise enterprise operations analyst. Answer only from the provided authorized synthetic CPQ analytics context. Explicitly call out synthetic data and refuse unsupported claims." }, { role: "user", content: JSON.stringify({ question: input.question, grounding }) }] }); const content = response.choices?.[0]?.message?.content; const output = { answer: typeof content === "string" ? content : getAssistantAnswer(input.question, scopeQuotes), evidence: grounding }; if (!validateAiOutput(output)) return fallback(); const telemetry = safeTelemetry({ requestId, userId: ctx.user.openId, role, promptVersion: "cpq-grounded-v2", model: "configured", latencyMs: Date.now() - started, tokenUsage: null, estimatedCost: null, toolCalls: [], retrievalSources: [grounding.source], fallbackUsed: false, outcome: "SUCCESS" as const, createdAt: new Date().toISOString() }); await persistAiTelemetry(telemetry); return { ...output, grounded: true, fallback: false as const, telemetry }; } catch { return fallback(); } }),
    assistant: publicProcedure.input(z.object({ question: z.string().min(1) })).mutation(async ({ input }) => {
      const fallback = () => ({ answer: getAssistantAnswer(input.question, quotes), grounded: true, fallback: true as const });
      if (process.env.CPQ_ENABLE_LLM !== "true" || !process.env.BUILT_IN_FORGE_API_KEY || !process.env.BUILT_IN_FORGE_API_URL) return fallback();
      try {
        const response = await invokeLLM({ messages: [
          { role: "system", content: "You are a concise enterprise operations analyst. Answer only from the provided synthetic CPQ analytics context. Explicitly call out that the data is synthetic and never claim Pentair production findings or realized savings." },
          { role: "user", content: getGroundedContext(input.question, quotes) },
        ] });
        const content = response.choices?.[0]?.message?.content;
        const answer = typeof content === "string" ? content : fallback().answer;
        return { answer, grounded: true, fallback: false as const };
      } catch { return fallback(); }
    }),
  }),
});

export type AppRouter = typeof appRouter;
