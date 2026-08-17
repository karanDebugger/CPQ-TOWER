import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { permissionProcedure, publicProcedure, router } from "./_core/trpc";
import { getAssistantAnswer, getBreakdowns, getBusinessCase, getControlEffectiveness, getControls, getExceptionPriority, getGroundedContext, getIntelligence, getKpis, getLineage, getManagementBrief, getPareto, getPilot, getQualityReport, getRisk, getTrends, generateQuotes, simulateScenario } from "./cpq-engine";
import { invokeLLM } from "./_core/llm";
import { PILOT_SCOPE, RULE_DEFINITIONS } from "@shared/cpq";
import { z } from "zod";
import { SyntheticAdapter, validateCanonicalQuotes } from "./production/adapters";

const quotes = generateQuotes(10000, 42);
const scopeQuotes = quotes.filter((row) => row.productFamily === PILOT_SCOPE.productFamily && row.channel === PILOT_SCOPE.channel && row.region === PILOT_SCOPE.region && row.quoteType === PILOT_SCOPE.quoteType);

export const appRouter = router({
  system: systemRouter,
  production: router({
    readiness: permissionProcedure("view:analytics").query(({ ctx }) => ({ ok: true, enterpriseRole: ctx.user.role === "admin" ? "Administrator" : "CPQ Analyst", permissionsBoundary: "API-enforced", syntheticOnly: true })),
    adapterPreview: permissionProcedure("view:analytics").query(async () => { const rows = await new SyntheticAdapter(100, 42).fetch("batch"); return validateCanonicalQuotes(rows, "preview"); }),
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
    quote: publicProcedure.input(z.object({ quoteId: z.string() })).query(({ input }) => {
      const row = quotes.find((quote) => quote.quoteId === input.quoteId);
      if (!row) return null;
      return { ...row, risk: getRisk(row, quotes), controls: getControls(row) };
    }),
    pilot: publicProcedure.query(() => getPilot(quotes)),
    scenario: publicProcedure.input(z.object({ discountThreshold: z.number(), approvalSlaHours: z.number(), configurationCoverage: z.number(), requiredFieldCompliance: z.number(), priceVersionEnforcement: z.number(), documentCompleteness: z.number(), controlAdoption: z.number() })).query(({ input }) => simulateScenario(scopeQuotes, input)),
    businessCase: publicProcedure.input(z.object({ annualVolume: z.number(), reworkHours: z.number(), hourlyCost: z.number(), expediteCost: z.number(), marginProtection: z.number(), implementationCost: z.number(), maintenanceCost: z.number() })).query(({ input }) => getBusinessCase(input)),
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
