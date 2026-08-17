import { generateQuotes } from "../cpq-engine";
import type { SyntheticQuote } from "@shared/cpq";

export type DataSourceKind = "synthetic" | "cpq" | "erp";
export type IngestionMode = "batch" | "incremental";

export type ValidationIssue = { code: string; field?: string; message: string; quoteId?: string };
export type IngestionReport = {
  ingestionId: string;
  source: DataSourceKind;
  mode: IngestionMode;
  status: "SUCCEEDED" | "PARTIAL" | "FAILED";
  received: number;
  accepted: number;
  rejected: number;
  duplicateCount: number;
  issues: ValidationIssue[];
  lineage: { sourceSystem: string; extract: string; mappingVersion: string; calculatedAt: string };
};

export interface DataSource {
  readonly kind: DataSourceKind;
  fetch(mode: IngestionMode): Promise<SyntheticQuote[]>;
}

export class SyntheticAdapter implements DataSource {
  readonly kind = "synthetic" as const;
  constructor(private readonly count = 10000, private readonly seed = 42) {}
  async fetch(_mode: IngestionMode) { return generateQuotes(this.count, this.seed); }
}

export class CPQAdapter implements DataSource {
  readonly kind = "cpq" as const;
  async fetch(_mode: IngestionMode): Promise<SyntheticQuote[]> {
    throw new Error("CPQ connector is an interface boundary; configure an approved credentialed implementation before use.");
  }
}

export class ERPAdapter implements DataSource {
  readonly kind = "erp" as const;
  async fetch(_mode: IngestionMode): Promise<SyntheticQuote[]> {
    throw new Error("ERP connector is an interface boundary; configure an approved credentialed implementation before use.");
  }
}

export function validateCanonicalQuotes(rows: SyntheticQuote[], ingestionId = `ing-${Date.now()}`): IngestionReport {
  const issues: ValidationIssue[] = [];
  const seen = new Set<string>();
  let duplicateCount = 0;
  rows.forEach((row) => {
    if (seen.has(row.quoteId)) { duplicateCount++; issues.push({ code: "DUPLICATE_ID", field: "quoteId", quoteId: row.quoteId, message: "Quote ID is duplicated within the ingestion batch." }); }
    seen.add(row.quoteId);
    if (!row.quoteId || !row.productFamily || !row.channel || !row.region) issues.push({ code: "REQUIRED_FIELD", quoteId: row.quoteId, message: "Canonical identity and commercial dimensions are required." });
    if (Number.isNaN(new Date(row.createdAt).getTime()) || (row.releasedAt && Number.isNaN(new Date(row.releasedAt).getTime()))) issues.push({ code: "INVALID_TIMESTAMP", quoteId: row.quoteId, message: "Timestamp cannot be parsed as an ISO date." });
    if (row.releasedAt && new Date(row.releasedAt) < new Date(row.requestCompleteAt)) issues.push({ code: "TIMESTAMP_ORDER", quoteId: row.quoteId, message: "Release cannot precede request completion." });
    if (row.discountPercentage < 0 || row.discountPercentage > 100) issues.push({ code: "RANGE", field: "discountPercentage", quoteId: row.quoteId, message: "Discount must be between 0 and 100." });
  });
  const rejectedIds = new Set(issues.filter((issue) => issue.quoteId).map((issue) => issue.quoteId));
  const accepted = rows.filter((row) => !rejectedIds.has(row.quoteId)).length;
  return { ingestionId, source: "synthetic", mode: "batch", status: accepted === rows.length ? "SUCCEEDED" : accepted ? "PARTIAL" : "FAILED", received: rows.length, accepted, rejected: rows.length - accepted, duplicateCount, issues: issues.slice(0, 100), lineage: { sourceSystem: "SyntheticAdapter", extract: "generateQuotes(seed=42)", mappingVersion: "canonical-cpq-v1", calculatedAt: new Date().toISOString() } };
}
