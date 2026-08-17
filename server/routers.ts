import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getAssistantAnswer, getBreakdowns, getBusinessCase, getControls, getGroundedContext, getIntelligence, getKpis, getPareto, getPilot, getQualityReport, getRisk, generateQuotes } from "./cpq-engine";
import { invokeLLM } from "./_core/llm";
import { PILOT_SCOPE, RULE_DEFINITIONS } from "@shared/cpq";
import { z } from "zod";

const quotes = generateQuotes(10000, 42);

export const appRouter = router({
  system: systemRouter,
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
      kpis: getKpis(quotes),
      quality: getQualityReport(quotes),
      pareto: getPareto(quotes),
      breakdowns: getBreakdowns(quotes),
      pilot: getPilot(quotes),
      rules: RULE_DEFINITIONS,
      intelligence: getIntelligence(quotes),
      riskDistribution: ["LOW", "MEDIUM", "HIGH"].map((level) => ({ level, count: quotes.filter((row) => getRisk(row, quotes).level === level).length })),
      recentExceptions: quotes.filter((row) => row.exceptionFlag).slice(0, 12).map((row) => ({ ...row, risk: getRisk(row, quotes), controls: getControls(row) })),
    })),
    quotes: publicProcedure.input(z.object({ search: z.string().optional(), risk: z.string().optional(), exceptionType: z.string().optional(), limit: z.number().min(10).max(100).default(50) }).optional()).query(({ input }) => {
      const filtered = quotes.filter((row) => {
        const risk = getRisk(row, quotes);
        return (!input?.search || `${row.quoteId} ${row.product} ${row.productFamily}`.toLowerCase().includes(input.search.toLowerCase())) && (!input?.risk || risk.level === input.risk) && (!input?.exceptionType || row.exceptionType === input.exceptionType);
      });
      return filtered.slice(0, input?.limit ?? 50).map((row) => ({ ...row, cycleTimeHours: row.releasedAt ? Math.round(((new Date(row.releasedAt).getTime() - new Date(row.requestCompleteAt).getTime()) / 3600000) * 10) / 10 : null, risk: getRisk(row, quotes), controls: getControls(row) }));
    }),
    quote: publicProcedure.input(z.object({ quoteId: z.string() })).query(({ input }) => {
      const row = quotes.find((quote) => quote.quoteId === input.quoteId);
      if (!row) return null;
      return { ...row, risk: getRisk(row, quotes), controls: getControls(row) };
    }),
    pilot: publicProcedure.query(() => getPilot(quotes)),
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
