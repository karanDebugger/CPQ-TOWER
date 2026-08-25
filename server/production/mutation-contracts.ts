export type MutationResult<T> = { replayed: boolean; value: T };

/**
 * Deterministic in-process contract harness for idempotency tests.
 * Production persistence remains database-backed; this class is deliberately
 * limited to concurrency semantics and is never a production data store.
 */
export class MutationLedger {
  private readonly operations = new Map<string, Promise<unknown>>();

  async once<T>(namespace: "exception" | "control" | "ingestion", key: string, operation: () => Promise<T>): Promise<MutationResult<T>> {
    const ledgerKey = `${namespace}:${key}`;
    const existing = this.operations.get(ledgerKey) as Promise<T> | undefined;
    if (existing) return { replayed: true, value: await existing };
    const pending = operation();
    this.operations.set(ledgerKey, pending);
    return { replayed: false, value: await pending };
  }
}
