import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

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
});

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
});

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
