import { describe, expect, it } from "vitest";
import { RateLimiter } from "./production/rate-limit";
import { advanceCheckpoint, canIngestionTransition, classifyIngestionFailure, createIngestionJob, replayFailedJob, retryOrFail, transitionIngestion } from "./production/ingestion";
import { canControlTransition, createNextControlVersion, transitionControl } from "./production/control-governance";
import { authorizedGrounding, refuseUnauthorized, safeTelemetry, validateAiOutput } from "./production/ai-governance";
import { MetricsRegistry } from "./production/observability";
import { auditEventForTransition, transitionException } from "./production/workflow";
import { CircuitBreaker, TimeoutError, exponentialBackoff, withTimeout } from "./production/reliability";
import { MutationLedger } from "./production/mutation-contracts";
import { generateQuotes, getKpis } from "./cpq-engine";

describe("Phase 3 hardening contracts", () => {
  it("enforces configurable rate limits and resets the bucket", () => {
    const limiter = new RateLimiter({ default: { windowMs: 100, max: 2 } });
    expect(limiter.take("u", "default", 0).allowed).toBe(true);
    expect(limiter.take("u", "default", 1).allowed).toBe(true);
    expect(limiter.take("u", "default", 2).allowed).toBe(false);
    expect(limiter.take("u", "default", 101).allowed).toBe(true);
  });

  it("supports ingestion lifecycle, idempotent run identity, and bounded retries", () => {
    const job = createIngestionJob({ source: "synthetic", mode: "incremental", idempotencyKey: "same-key-123", sourceCheckpoint: "cp-1", now: "2026-01-01T00:00:00.000Z", maxAttempts: 2 });
    expect(createIngestionJob({ source: "synthetic", mode: "incremental", idempotencyKey: "same-key-123" }).runId).toBe(job.runId);
    expect(canIngestionTransition("RECEIVED", "VALIDATING")).toBe(true);
    const processing = transitionIngestion(transitionIngestion(transitionIngestion(job, "VALIDATING"), "VALIDATED"), "PROCESSING");
    expect(retryOrFail(processing, "temporary").state).toBe("RETRYING");
    const retried = retryOrFail(processing, "temporary");
    expect(retryOrFail({ ...retried, state: "PROCESSING" }, "permanent").state).toBe("FAILED");
    expect(classifyIngestionFailure({ kind: "NON_RETRYABLE", code: "SCHEMA_INVALID", message: "bad" })).toBe("NON_RETRYABLE");
    const completed = transitionIngestion({ ...processing, state: "PROCESSING" }, "COMPLETED");
    expect(advanceCheckpoint(completed, "cp-2").sourceCheckpoint).toBe("cp-2");
    expect(replayFailedJob({ ...completed, state: "FAILED" }).state).toBe("RETRYING");
  });

  it("prevents silent active control mutation and enforces approval before activation", () => {
    const active = { controlId: "PRC-001", versionId: "PRC-001-v1", version: 1, lifecycle: "ACTIVE" as const, definition: "priceVersion != current", threshold: null, severity: "Warning", owner: "pricing", rationale: "freshness", effectiveAt: "2026-01-01", reviewAt: null, createdAt: "2026-01-01", createdBy: "owner", approvedAt: "2026-01-01", approvedBy: "owner" };
    const next = createNextControlVersion(active, { definition: "priceVersion !== current", threshold: null, severity: "Warning", owner: "pricing", rationale: "freshness v2", createdBy: "owner" });
    expect(next.version).toBe(2);
    expect(next.lifecycle).toBe("DRAFT");
    expect(canControlTransition("PENDING_APPROVAL", "ACTIVE")).toBe(true);
    expect(() => transitionControl({ ...next, lifecycle: "PENDING_APPROVAL" }, "ACTIVE", { id: "approver", approved: false })).toThrow();
    expect(transitionControl({ ...next, lifecycle: "PENDING_APPROVAL" }, "ACTIVE", { id: "approver", approved: true }).approvedBy).toBe("approver");
  });

  it("filters AI grounding by permission and validates structured output", () => {
    expect(authorizedGrounding("CPQ Analyst", "view:analytics", { source: "kpis", quoteIds: ["Q1"], fields: ["exceptionRate"] })).not.toBeNull();
    expect(authorizedGrounding("Auditor", "manage:controls", { source: "controls", quoteIds: [], fields: [] })).toBeNull();
    expect(refuseUnauthorized("Auditor", "manage:controls").refusal).toBe(true);
    expect(validateAiOutput({ answer: "synthetic", evidence: [] })).toBe(true);
    expect(Object.isFrozen(safeTelemetry({ requestId: "r", userId: "u", role: "CPQ Analyst", promptVersion: "v1", model: "fallback", latencyMs: 1, tokenUsage: null, estimatedCost: 0, toolCalls: [], retrievalSources: [], fallbackUsed: true, outcome: "SUCCESS", createdAt: new Date().toISOString() }))).toBe(true);
  });

  it("keeps larger synthetic analytics within a bounded smoke-test budget", () => {
    const started = performance.now();
    const rows = generateQuotes(20000, 42);
    const kpis = getKpis(rows.slice(0, 5000));
    expect(rows).toHaveLength(20000);
    expect(kpis.totalQuotes).toBe(5000);
    expect(performance.now() - started).toBeLessThan(5000);
  });

  it("enforces exception workflow transitions and emits immutable audit evidence", () => {
    const transition = transitionException({ exceptionId: "EX-1", from: "OPEN", to: "TRIAGED", actorId: "user-1", reason: "Validated pricing exception", correlationId: "corr-1234" });
    expect(transition.occurredAt).toBeTruthy();
    expect(() => transitionException({ ...transition, to: "CLOSED" })).toThrow();
    const event = auditEventForTransition(transition);
    expect(event.action).toBe("OPEN_TO_TRIAGED");
    expect(Object.isFrozen(event)).toBe(true);
  });

  it("bounds concurrent requests and preserves deterministic ingestion identity", async () => {
    const limiter = new RateLimiter({ default: { windowMs: 1_000, max: 10 } });
    const decisions = await Promise.all(Array.from({ length: 100 }, (_, index) => Promise.resolve(limiter.take("concurrent-user", "default", index))));
    expect(decisions.filter((decision) => decision.allowed)).toHaveLength(10);
    const keys = await Promise.all(Array.from({ length: 50 }, () => Promise.resolve(createIngestionJob({ source: "synthetic", mode: "incremental", idempotencyKey: "concurrent-replay-key" }).runId)));
    expect(new Set(keys).size).toBe(1);
  });

  it("provides bounded timeout, backoff, and circuit-breaker contracts", async () => {
    await expect(withTimeout("slow-op", new Promise((resolve) => setTimeout(resolve, 20)), 1)).rejects.toBeInstanceOf(TimeoutError);
    expect(exponentialBackoff(0, 100, 1_000)).toBe(100);
    expect(exponentialBackoff(5, 100, 1_000)).toBe(1_000);
    const breaker = new CircuitBreaker(2, 60_000);
    breaker.recordFailure(); breaker.recordFailure();
    expect(breaker.canRequest()).toBe(false);
    breaker.recordSuccess();
    expect(breaker.canRequest()).toBe(true);
  });

  it("enforces database-independent at-most-once mutation contracts", async () => {
    const ledger = new MutationLedger();
    let executions = 0;
    const results = await Promise.all(["exception", "control", "ingestion"].flatMap((namespace) => Array.from({ length: 25 }, () => ledger.once(namespace as "exception" | "control" | "ingestion", "same-key", async () => { executions += 1; await Promise.resolve(); return "committed"; }))));
    expect(executions).toBe(3);
    expect(results.filter((result) => !result.replayed)).toHaveLength(3);
    expect(results.every((result) => result.value === "committed")).toBe(true);
  });

  it("records structured metrics", () => {
    const registry = new MetricsRegistry();
    registry.increment("api.requests"); registry.observe("api.latency", 12);
    expect(registry.snapshot().counters["api.requests"]).toBe(1);
    expect(registry.snapshot().latencyMs["api.latency"]?.max).toBe(12);
  });
});
