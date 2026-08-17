# Next Implementation Brief — AI Evidence Presentation

## Scope

This increment continues from the configuration-aware AI checkpoint and surfaces the existing permission-scoped configuration evidence in the AI Assistant UI. It does not add a new retrieval engine or change KPI/control semantics.

The Assistant now uses the protected `assistantSecure` procedure, presents active configuration evidence with control ID, version, threshold, observed value, and deterministic decision, and labels the result as synthetic/modelled rather than production evidence. A configuration-oriented prompt is available, and mutation errors show an accessible retry state. The existing deterministic fallback and optional server-side LLM path remain intact.

## Validation

| Check | Result |
|---|---|
| TypeScript | PASS |
| Full Vitest suite | PASS — 70 tests across 11 files |
| Scoped lint | PASS |
| Production build | PASS; existing chunk-size warning remains informational |
| Local health/readiness load | PASS — 400 requests, 0% errors, p50 7.99ms, p95 25.06ms |
| Visual verification | PASS — Assistant evidence presentation and synthetic/NO-GO labels are legible |

## Boundary

The six historical external prerequisites remain **BLOCKED / EXTERNAL / RED**. No enterprise session states, disposable database proof, hosted scanner result, security-owner disposition, sustained production-like soak, Pentair system, Pentair data, or production certification was introduced.
