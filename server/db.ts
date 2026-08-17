import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

import { ingestionJobs } from "../drizzle/schema";
import type { IngestionJob } from "./production/ingestion";

export async function findIngestionJobByKey(idempotencyKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(ingestionJobs).where(eq(ingestionJobs.idempotencyKey, idempotencyKey)).limit(1);
  return result[0];
}

export async function persistIngestionJob(job: IngestionJob) {
  const started = Date.now();
  metrics.increment("ingestion.runs");
  metrics.increment("ingestion.records.received", job.received);
  metrics.increment("ingestion.records.accepted", job.accepted);
  metrics.increment("ingestion.records.rejected", job.rejected);
  if (job.rejected > 0) metrics.increment("ingestion.quality_failures");
  const db = await getDb();
  if (!db) { metrics.observe("ingestion.persistence_ms", Date.now() - started); return { persisted: false as const, job }; }
  const existing = await findIngestionJobByKey(job.idempotencyKey);
  if (existing) { metrics.observe("ingestion.persistence_ms", Date.now() - started); return { persisted: true as const, idempotentReplay: true as const, job: existing }; }
  await db.transaction(async (tx) => {
    await tx.insert(ingestionJobs).values({ runId: job.runId, source: job.source, mode: job.mode, idempotencyKey: job.idempotencyKey, sourceCheckpoint: job.sourceCheckpoint, state: job.state, attempt: job.attempt, maxAttempts: job.maxAttempts, received: job.received, accepted: job.accepted, rejected: job.rejected, qualityScore: job.qualityScore, lineageId: job.lineageId, error: job.error });
    await tx.insert(lineageRecords).values({ lineageId: job.lineageId, sourceSystem: job.source, extractReference: job.runId, mappingVersion: "canonical-v1", sourceCheckpoint: job.sourceCheckpoint, rowCount: job.received });
    const score = job.qualityScore ?? 0;
    await tx.insert(qualityReports).values({ runId: job.runId, score, completeness: score, validity: score, consistency: score, issueCount: job.rejected, correctedCount: 0, issuesJson: JSON.stringify(job.error ? [job.error] : []) });
  });
  metrics.observe("ingestion.persistence_ms", Date.now() - started);
  return { persisted: true as const, idempotentReplay: false as const, job };
}

import { exceptions, auditEvents, workflowEvents, lineageRecords, qualityReports, controlVersions } from "../drizzle/schema";
import { auditEventForTransition, transitionException } from "./production/workflow";
import { metrics } from "./production/observability";

export async function persistControlVersion(version: { controlId: string; versionId: string; version: number; lifecycle: "DRAFT" | "TESTING" | "PENDING_APPROVAL" | "ACTIVE" | "SUSPENDED" | "RETIRED"; definition: string; threshold: number | null; severity: string; owner: string; rationale: string; effectiveAt: string | null; reviewAt: string | null; createdAt: string; createdBy: string; approvedAt: string | null; approvedBy: string | null }) {
  const db = await getDb();
  if (!db) return { persisted: false as const, version };
  await db.insert(controlVersions).values({ controlId: version.controlId, versionId: version.versionId, version: version.version, lifecycle: version.lifecycle, definition: version.definition, threshold: version.threshold, severity: version.severity, owner: version.owner, rationale: version.rationale, effectiveAt: version.effectiveAt ? new Date(version.effectiveAt) : null, reviewAt: version.reviewAt ? new Date(version.reviewAt) : null, createdAt: new Date(version.createdAt), createdBy: version.createdBy, approvedAt: version.approvedAt ? new Date(version.approvedAt) : null, approvedBy: version.approvedBy });
  return { persisted: true as const, version };
}

type PersistedTransitionInput = { externalId: string; quoteId: string; from: "OPEN" | "TRIAGED" | "ASSIGNED" | "IN_REVIEW" | "ACTION_REQUIRED" | "RESOLVED" | "CLOSED"; to: "OPEN" | "TRIAGED" | "ASSIGNED" | "IN_REVIEW" | "ACTION_REQUIRED" | "RESOLVED" | "CLOSED"; actorId: string; reason: string; correlationId: string };
export async function persistExceptionTransition(input: PersistedTransitionInput) {
  const transition = transitionException({ exceptionId: input.externalId, from: input.from, to: input.to, actorId: input.actorId, reason: input.reason, correlationId: input.correlationId });
  const event = auditEventForTransition(transition);
  const db = await getDb();
  if (!db) return { persisted: false as const, idempotentReplay: false as const, transition, audit: event };
  const result = await db.transaction(async (tx) => {
    const existing = await tx.select({ id: auditEvents.id }).from(auditEvents).where(eq(auditEvents.correlationId, input.correlationId)).limit(1);
    if (existing.length > 0) return { idempotentReplay: true as const };
    await tx.insert(exceptions).values({ externalId: input.externalId, quoteId: input.quoteId, state: input.to, reason: input.reason, updatedAt: new Date(), createdAt: new Date() }).onDuplicateKeyUpdate({ set: { state: input.to, reason: input.reason, updatedAt: new Date() } });
    await tx.insert(auditEvents).values({ entityType: event.entityType, entityId: event.entityId, action: event.action, actorId: event.actorId, previousState: event.previousState, newState: event.newState, reason: event.reason, correlationId: event.correlationId, occurredAt: new Date(event.occurredAt) });
    await tx.insert(workflowEvents).values({ exceptionId: input.externalId, fromState: input.from, toState: input.to, actorId: input.actorId, reason: input.reason, correlationId: input.correlationId, occurredAt: new Date(event.occurredAt) });
    return { idempotentReplay: false as const };
  });
  return { persisted: true as const, idempotentReplay: result.idempotentReplay, transition, audit: event };
}

import { aiInteractions } from "../drizzle/schema";
import type { AiTelemetry } from "./production/ai-governance";
export async function persistAiTelemetry(telemetry: AiTelemetry) {
  const db = await getDb();
  if (!db) return { persisted: false as const };
  await db.insert(aiInteractions).values({ requestId: telemetry.requestId, userId: telemetry.userId, role: telemetry.role, promptVersion: telemetry.promptVersion, model: telemetry.model, latencyMs: telemetry.latencyMs, tokenUsage: telemetry.tokenUsage, estimatedCost: telemetry.estimatedCost == null ? null : String(telemetry.estimatedCost), toolCallsJson: JSON.stringify(telemetry.toolCalls), sourcesJson: JSON.stringify(telemetry.retrievalSources), fallbackUsed: telemetry.fallbackUsed ? 1 : 0, outcome: telemetry.outcome, errorCode: telemetry.errorCode ?? null });
  return { persisted: true as const };
}

export async function updateIngestionJob(runId: string, patch: Partial<Pick<IngestionJob, "state" | "attempt" | "received" | "accepted" | "rejected" | "qualityScore" | "sourceCheckpoint" | "error">>) {
  const started = Date.now();
  if (patch.state === "FAILED") metrics.increment("ingestion.failures");
  if (patch.rejected && patch.rejected > 0) metrics.increment("ingestion.quality_failures");
  if (patch.received) metrics.increment("ingestion.records.received", patch.received);
  if (patch.accepted) metrics.increment("ingestion.records.accepted", patch.accepted);
  if (patch.rejected) metrics.increment("ingestion.records.rejected", patch.rejected);
  const db = await getDb();
  if (!db) { metrics.observe("ingestion.update_ms", Date.now() - started); return { persisted: false as const, runId, patch }; }
  await db.update(ingestionJobs).set({ ...patch, updatedAt: new Date() }).where(eq(ingestionJobs.runId, runId));
  metrics.observe("ingestion.update_ms", Date.now() - started);
  return { persisted: true as const, runId, patch };
}

export async function persistConfigurationVersion(version: { controlId: string; versionId: string; version: number; lifecycle: "DRAFT" | "TESTING" | "PENDING_APPROVAL" | "ACTIVE" | "SUSPENDED" | "RETIRED"; definition: string; threshold: number | null; severity: string; owner: string; rationale: string; effectiveAt: string | null; reviewAt: string | null; createdAt: string; createdBy: string; approvedAt: string | null; approvedBy: string | null }, audit: { action: string; previousVersion: number; newVersion: number; changeSummary: string }) {
  const db = await getDb();
  if (!db) return { persisted: false as const, version, audit };
  const result = await db.transaction(async (tx) => {
    const existing = await tx.select({ id: controlVersions.id }).from(controlVersions).where(eq(controlVersions.versionId, version.versionId)).limit(1);
    if (existing.length > 0) return { idempotentReplay: true as const };
    await tx.insert(controlVersions).values({ controlId: version.controlId, versionId: version.versionId, version: version.version, lifecycle: version.lifecycle, definition: version.definition, threshold: version.threshold, severity: version.severity, owner: version.owner, rationale: version.rationale, effectiveAt: version.effectiveAt ? new Date(version.effectiveAt) : null, reviewAt: version.reviewAt ? new Date(version.reviewAt) : null, createdAt: new Date(version.createdAt), createdBy: version.createdBy, approvedAt: version.approvedAt ? new Date(version.approvedAt) : null, approvedBy: version.approvedBy });
    await tx.insert(auditEvents).values({ entityType: "control_configuration", entityId: version.controlId, action: audit.action, actorId: version.createdBy, previousState: String(audit.previousVersion), newState: String(audit.newVersion), reason: audit.changeSummary, correlationId: version.versionId, occurredAt: new Date(version.createdAt) });
    return { idempotentReplay: false as const };
  });
  return { persisted: true as const, idempotentReplay: result.idempotentReplay, version, audit };
}
