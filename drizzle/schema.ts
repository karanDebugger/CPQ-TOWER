import { boolean, decimal, index, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/** Canonical adapter-ready quote schema. The active demo generates rows in memory so no production data is required. */
export const syntheticQuotes = mysqlTable("synthetic_quotes", {
  id: int("id").autoincrement().primaryKey(),
  quoteId: varchar("quoteId", { length: 32 }).notNull().unique(),
  createdAt: timestamp("createdAt").notNull(),
  requestCompleteAt: timestamp("requestCompleteAt").notNull(),
  releasedAt: timestamp("releasedAt"),
  productFamily: varchar("productFamily", { length: 128 }).notNull(),
  product: varchar("product", { length: 128 }).notNull(),
  channel: varchar("channel", { length: 64 }).notNull(),
  region: varchar("region", { length: 64 }).notNull(),
  quoteType: varchar("quoteType", { length: 64 }).notNull(),
  quoteStatus: varchar("quoteStatus", { length: 32 }).notNull(),
  orderStatus: varchar("orderStatus", { length: 32 }).notNull(),
  configurationStatus: varchar("configurationStatus", { length: 32 }).notNull(),
  options: text("options").notNull(),
  compatibilityStatus: varchar("compatibilityStatus", { length: 32 }).notNull(),
  requiredAttributeStatus: varchar("requiredAttributeStatus", { length: 32 }).notNull(),
  configurationRevisionCount: int("configurationRevisionCount").notNull(),
  priceVersion: varchar("priceVersion", { length: 32 }).notNull(),
  currentPriceVersion: varchar("currentPriceVersion", { length: 32 }).notNull(),
  basePrice: decimal("basePrice", { precision: 14, scale: 2 }).notNull(),
  quotedPrice: decimal("quotedPrice", { precision: 14, scale: 2 }).notNull(),
  discountPercentage: decimal("discountPercentage", { precision: 6, scale: 2 }).notNull(),
  pricingException: boolean("pricingException").notNull(),
  approvalRequired: boolean("approvalRequired").notNull(),
  approvalStatus: varchar("approvalStatus", { length: 32 }).notNull(),
  approvalCreatedAt: timestamp("approvalCreatedAt"),
  approvalCompletedAt: timestamp("approvalCompletedAt"),
  approvalAgeHours: decimal("approvalAgeHours", { precision: 8, scale: 2 }).notNull(),
  reworkFlag: boolean("reworkFlag").notNull(),
  reworkCount: int("reworkCount").notNull(),
  customerClarificationCount: int("customerClarificationCount").notNull(),
  documentComplete: boolean("documentComplete").notNull(),
  exceptionFlag: boolean("exceptionFlag").notNull(),
  exceptionType: varchar("exceptionType", { length: 32 }),
  convertedToOrder: boolean("convertedToOrder").notNull(),
  orderDate: timestamp("orderDate"),
  requestedDate: timestamp("requestedDate").notNull(),
  promisedDate: timestamp("promisedDate").notNull(),
  actualDate: timestamp("actualDate"),
}, (table) => ({
  createdAtIdx: index("synthetic_quotes_created_at_idx").on(table.createdAt),
  scopeIdx: index("synthetic_quotes_scope_idx").on(table.productFamily, table.channel, table.region, table.quoteType),
  statusIdx: index("synthetic_quotes_status_idx").on(table.quoteStatus, table.orderStatus),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type SyntheticQuoteRow = typeof syntheticQuotes.$inferSelect;
export type InsertSyntheticQuote = typeof syntheticQuotes.$inferInsert;

export const exceptions = mysqlTable("exceptions", {
  id: int("id").autoincrement().primaryKey(),
  externalId: varchar("externalId", { length: 64 }).notNull().unique(),
  quoteId: varchar("quoteId", { length: 32 }).notNull(),
  state: mysqlEnum("state", ["OPEN", "TRIAGED", "ASSIGNED", "IN_REVIEW", "ACTION_REQUIRED", "RESOLVED", "CLOSED"]).default("OPEN").notNull(),
  priority: varchar("priority", { length: 8 }).default("P2").notNull(),
  owner: varchar("owner", { length: 128 }),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
}, (table) => ({
  quoteStateIdx: index("exceptions_quote_state_idx").on(table.quoteId, table.state),
  updatedAtIdx: index("exceptions_updated_at_idx").on(table.updatedAt),
}));

export const auditEvents = mysqlTable("audit_events", {
  id: int("id").autoincrement().primaryKey(),
  entityType: varchar("entityType", { length: 64 }).notNull(),
  entityId: varchar("entityId", { length: 128 }).notNull(),
  action: varchar("action", { length: 128 }).notNull(),
  actorId: varchar("actorId", { length: 128 }).notNull(),
  previousState: varchar("previousState", { length: 64 }),
  newState: varchar("newState", { length: 64 }),
  reason: text("reason"),
  correlationId: varchar("correlationId", { length: 128 }).notNull(),
  occurredAt: timestamp("occurredAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const scenarioRuns = mysqlTable("scenario_runs", {
  id: int("id").autoincrement().primaryKey(),
  scenarioId: varchar("scenarioId", { length: 128 }).notNull().unique(),
  createdBy: varchar("createdBy", { length: 128 }).notNull(),
  calculationVersion: varchar("calculationVersion", { length: 32 }).notNull(),
  assumptions: text("assumptions").notNull(),
  outputs: text("outputs").notNull(),
  executedAt: timestamp("executedAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Exception = typeof exceptions.$inferSelect;
export type AuditEvent = typeof auditEvents.$inferSelect;
export type ScenarioRun = typeof scenarioRuns.$inferSelect;

export const ingestionJobs = mysqlTable("ingestion_jobs", {
  id: int("id").autoincrement().primaryKey(),
  runId: varchar("runId", { length: 128 }).notNull().unique(),
  source: varchar("source", { length: 64 }).notNull(),
  mode: mysqlEnum("mode", ["batch", "incremental"]).notNull(),
  idempotencyKey: varchar("idempotencyKey", { length: 160 }).notNull().unique(),
  sourceCheckpoint: varchar("sourceCheckpoint", { length: 255 }),
  state: mysqlEnum("state", ["RECEIVED", "VALIDATING", "VALIDATED", "PROCESSING", "RETRYING", "COMPLETED", "FAILED"]).notNull(),
  attempt: int("attempt").default(0).notNull(),
  maxAttempts: int("maxAttempts").default(3).notNull(),
  received: int("received").default(0).notNull(),
  accepted: int("accepted").default(0).notNull(),
  rejected: int("rejected").default(0).notNull(),
  qualityScore: int("qualityScore"),
  lineageId: varchar("lineageId", { length: 128 }).notNull(),
  error: text("error"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const lineageRecords = mysqlTable("lineage_records", {
  id: int("id").autoincrement().primaryKey(),
  lineageId: varchar("lineageId", { length: 128 }).notNull().unique(),
  sourceSystem: varchar("sourceSystem", { length: 128 }).notNull(),
  extractReference: varchar("extractReference", { length: 255 }).notNull(),
  mappingVersion: varchar("mappingVersion", { length: 64 }).notNull(),
  sourceCheckpoint: varchar("sourceCheckpoint", { length: 255 }),
  rowCount: int("rowCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const qualityReports = mysqlTable("quality_reports", {
  id: int("id").autoincrement().primaryKey(),
  runId: varchar("runId", { length: 128 }).notNull(),
  score: int("score").notNull(),
  completeness: int("completeness").notNull(),
  validity: int("validity").notNull(),
  consistency: int("consistency").notNull(),
  issueCount: int("issueCount").default(0).notNull(),
  correctedCount: int("correctedCount").default(0).notNull(),
  issuesJson: text("issuesJson").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const controlVersions = mysqlTable("control_versions", {
  id: int("id").autoincrement().primaryKey(),
  controlId: varchar("controlId", { length: 64 }).notNull(),
  versionId: varchar("versionId", { length: 128 }).notNull().unique(),
  version: int("version").notNull(),
  lifecycle: mysqlEnum("lifecycle", ["DRAFT", "TESTING", "PENDING_APPROVAL", "ACTIVE", "SUSPENDED", "RETIRED"]).notNull(),
  definition: text("definition").notNull(),
  threshold: int("threshold"),
  severity: varchar("severity", { length: 32 }).notNull(),
  owner: varchar("owner", { length: 128 }).notNull(),
  rationale: text("rationale").notNull(),
  effectiveAt: timestamp("effectiveAt"),
  reviewAt: timestamp("reviewAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  createdBy: varchar("createdBy", { length: 128 }).notNull(),
  approvedAt: timestamp("approvedAt"),
  approvedBy: varchar("approvedBy", { length: 128 }),
});

export const controlExecutions = mysqlTable("control_executions", {
  id: int("id").autoincrement().primaryKey(),
  quoteId: varchar("quoteId", { length: 32 }).notNull(),
  controlId: varchar("controlId", { length: 64 }).notNull(),
  controlVersion: varchar("controlVersion", { length: 128 }).notNull(),
  evaluatedCondition: text("evaluatedCondition").notNull(),
  actualValue: varchar("actualValue", { length: 255 }),
  threshold: varchar("threshold", { length: 255 }),
  evidence: text("evidence").notNull(),
  severity: varchar("severity", { length: 32 }).notNull(),
  executedAt: timestamp("executedAt").defaultNow().notNull(),
});

export const workflowEvents = mysqlTable("workflow_events", {
  id: int("id").autoincrement().primaryKey(),
  exceptionId: varchar("exceptionId", { length: 128 }).notNull(),
  fromState: varchar("fromState", { length: 64 }).notNull(),
  toState: varchar("toState", { length: 64 }).notNull(),
  actorId: varchar("actorId", { length: 128 }).notNull(),
  reason: text("reason").notNull(),
  correlationId: varchar("correlationId", { length: 128 }).notNull(),
  occurredAt: timestamp("occurredAt").defaultNow().notNull(),
});

export const aiInteractions = mysqlTable("ai_interactions", {
  id: int("id").autoincrement().primaryKey(),
  requestId: varchar("requestId", { length: 128 }).notNull().unique(),
  userId: varchar("userId", { length: 128 }).notNull(),
  role: varchar("role", { length: 64 }).notNull(),
  promptVersion: varchar("promptVersion", { length: 64 }).notNull(),
  model: varchar("model", { length: 128 }).notNull(),
  latencyMs: int("latencyMs"),
  tokenUsage: int("tokenUsage"),
  estimatedCost: varchar("estimatedCost", { length: 64 }),
  toolCallsJson: text("toolCallsJson"),
  sourcesJson: text("sourcesJson"),
  fallbackUsed: int("fallbackUsed").default(0).notNull(),
  outcome: varchar("outcome", { length: 32 }).notNull(),
  errorCode: varchar("errorCode", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
