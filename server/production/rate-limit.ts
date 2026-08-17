import type { NextFunction, Request, Response } from "express";

export type RateLimitPolicy = { windowMs: number; max: number };
export type RateLimitDecision = { allowed: boolean; remaining: number; resetAt: number; retryAfterSeconds: number };

const DEFAULT_POLICIES: Record<string, RateLimitPolicy> = {
  default: { windowMs: 60_000, max: 120 },
  expensive: { windowMs: 60_000, max: 20 },
  ai: { windowMs: 60_000, max: 12 },
  mutation: { windowMs: 60_000, max: 30 },
};

type Bucket = { count: number; resetAt: number };
export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  constructor(private readonly policies: Record<string, RateLimitPolicy> = DEFAULT_POLICIES) {}
  take(key: string, className = "default", now = Date.now()): RateLimitDecision {
    const policy = this.policies[className] ?? this.policies.default;
    const current = this.buckets.get(`${className}:${key}`);
    const bucket = !current || current.resetAt <= now ? { count: 0, resetAt: now + policy.windowMs } : current;
    if (bucket.count >= policy.max) { this.buckets.set(`${className}:${key}`, bucket); return { allowed: false, remaining: 0, resetAt: bucket.resetAt, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }; }
    bucket.count += 1;
    this.buckets.set(`${className}:${key}`, bucket);
    return { allowed: true, remaining: Math.max(0, policy.max - bucket.count), resetAt: bucket.resetAt, retryAfterSeconds: 0 };
  }
  reset() { this.buckets.clear(); }
}

export function requestRateKey(req: Request) { return req.header("x-user-id") || req.ip || "anonymous"; }
export function rateLimitMiddleware(limiter: RateLimiter, className: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const decision = limiter.take(requestRateKey(req), className);
    res.setHeader("x-ratelimit-remaining", decision.remaining);
    res.setHeader("x-ratelimit-reset", decision.resetAt);
    if (!decision.allowed) { res.setHeader("retry-after", decision.retryAfterSeconds); return res.status(429).json({ error: "RATE_LIMITED", message: "Too many requests. Retry after the indicated interval.", retryAfterSeconds: decision.retryAfterSeconds }); }
    next();
  };
}

export function policiesFromEnv(): Record<string, RateLimitPolicy> {
  const read = (name: string, fallback: number) => { const parsed = Number(process.env[name]); return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback; };
  return { default: { windowMs: 60_000, max: read("CPQ_RATE_LIMIT_DEFAULT_MAX", 120) }, expensive: { windowMs: 60_000, max: read("CPQ_RATE_LIMIT_EXPENSIVE_MAX", 20) }, ai: { windowMs: 60_000, max: read("CPQ_RATE_LIMIT_AI_MAX", 12) }, mutation: { windowMs: 60_000, max: read("CPQ_RATE_LIMIT_MUTATION_MAX", 30) } };
}
