export class TimeoutError extends Error {
  constructor(operation: string, timeoutMs: number) {
    super(`${operation} timed out after ${timeoutMs}ms`);
    this.name = "TimeoutError";
  }
}

export async function withTimeout<T>(operation: string, work: Promise<T>, timeoutMs: number): Promise<T> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error("timeoutMs must be positive");
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work, new Promise<T>((_, reject) => { timer = setTimeout(() => reject(new TimeoutError(operation, timeoutMs)), timeoutMs); })]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function exponentialBackoff(attempt: number, baseMs = 250, maxMs = 10_000) {
  if (!Number.isInteger(attempt) || attempt < 0) throw new Error("attempt must be a non-negative integer");
  return Math.min(maxMs, baseMs * 2 ** attempt);
}

export class CircuitBreaker {
  private failures = 0;
  private openedAt = 0;
  constructor(private readonly threshold = 3, private readonly cooldownMs = 30_000) {}
  get state() { return this.openedAt > 0 && Date.now() - this.openedAt < this.cooldownMs ? "OPEN" : "CLOSED" as const; }
  canRequest() { return this.state === "CLOSED"; }
  recordSuccess() { this.failures = 0; this.openedAt = 0; }
  recordFailure() { this.failures += 1; if (this.failures >= this.threshold) this.openedAt = Date.now(); }
}
