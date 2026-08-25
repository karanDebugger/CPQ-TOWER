# Phase 13 AI Evidence UI Capability Matrix

| Domain | Status | Evidence | Remaining boundary |
|---|---|---|---|
| Permission-aware AI retrieval | GREEN locally | Assistant calls protected `assistantSecure`; unauthenticated access is denied by router contract. | Enterprise identity remains EXTERNAL. |
| Configuration evidence | GREEN locally | UI displays rule ID, version, threshold, observed value, and deterministic decision from structured grounding. | Synthetic evidence only. |
| Grounded fallback | GREEN locally | Configuration prompt and deterministic fallback remain usable without an external LLM. | Hosted model evaluation remains DEFERRED. |
| Synthetic boundary | GREEN | UI explicitly labels synthetic/modelled evidence and not a production explanation. | No production data or Pentair connectivity. |
| Error/retry UX | GREEN locally | Assistant mutation errors show an accessible alert and retry action. | Hosted failure-mode validation remains EXTERNAL. |
| Testing | GREEN locally | 70 Vitest tests pass; TypeScript, lint, build, visual verification, and load pass. | Authenticated E2E remains BLOCKED. |
| Reliability | GREEN local baseline | 400 health/readiness requests pass with 0% errors and 25.06ms p95. | Sustained production-like soak remains BLOCKED. |
| Security / dependencies | RED historical | No security gates were suppressed. | 48 dependency findings, including 6 high and 1 critical, remain unresolved. |
| Production decision | NO-GO | Local synthetic capability is validated but not certified. | All historical external prerequisites remain BLOCKED / EXTERNAL / RED. |
