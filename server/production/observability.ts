import type { NextFunction, Request, Response } from "express";

export type MetricSnapshot = { counters: Record<string, number>; latencyMs: Record<string, { count: number; total: number; max: number }> };
export class MetricsRegistry {
  private counters = new Map<string, number>();
  private latency = new Map<string, { count: number; total: number; max: number }>();
  increment(name: string, value = 1) { this.counters.set(name, (this.counters.get(name) ?? 0) + value); }
  observe(name: string, durationMs: number) { const current = this.latency.get(name) ?? { count: 0, total: 0, max: 0 }; current.count += 1; current.total += durationMs; current.max = Math.max(current.max, durationMs); this.latency.set(name, current); }
  snapshot(): MetricSnapshot { return { counters: Object.fromEntries(this.counters), latencyMs: Object.fromEntries(this.latency) }; }
  reset() { this.counters.clear(); this.latency.clear(); }
}
export const metrics = new MetricsRegistry();
export function logEvent(event: { severity: "INFO" | "WARN" | "ERROR"; service: string; operation: string; requestId?: string; durationMs?: number; result?: string; error?: string; context?: Record<string, unknown> }) { const safe = { timestamp: new Date().toISOString(), ...event }; const line = JSON.stringify(safe); if (event.severity === "ERROR") console.error(line); else if (event.severity === "WARN") console.warn(line); else console.log(line); }
export function observabilityMiddleware(req: Request, res: Response, next: NextFunction) { const started = Date.now(); const requestId = res.getHeader("x-request-id")?.toString() ?? "unknown"; metrics.increment("api.requests"); res.on("finish", () => { const durationMs = Date.now() - started; metrics.observe("api.latency", durationMs); metrics.increment(`api.status.${res.statusCode}`); logEvent({ severity: res.statusCode >= 500 ? "ERROR" : res.statusCode >= 400 ? "WARN" : "INFO", service: "cpq-control-tower", operation: `${req.method} ${req.path}`, requestId, durationMs, result: String(res.statusCode) }); }); next(); }
