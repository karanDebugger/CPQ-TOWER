# Phase 14 Implementation Report — Quote-Level Control Evidence

## Executive summary

The next locally verifiable enterprise capability is complete: the Quote Detail Drawer now exposes versioned deterministic control evidence for the selected synthetic quote. This closes the transparency gap between the existing triggered-control summary and the protected `controlEvidence` procedure. A stakeholder can now see not only which controls were triggered, but also the synthetic rule-catalog version, source-data version, threshold interpretation, observed value where applicable, and explicit decision for every configured control.

## Implemented change

The control engine now returns `threshold`, `observedValue`, and `decision` fields in addition to its existing control identifier, catalog version, source-data version, rationale, severity, action, recommendation, and contributor metadata. The existing control evaluation semantics were not changed. The selected quote flow calls the protected evidence procedure only when a quote is selected and an authenticated session exists. The drawer renders loading, unavailable, and populated states. It labels the content `SYNTHETIC / MODELLED` and explicitly describes the content as a versioned deterministic evaluation for the synthetic quote.

When a procedure call cannot return evidence, the UI fails closed with an unavailable message. It does not infer or fabricate evidence from the public quote payload. The new presentation is additive and does not alter KPI calculations, risk scores, quote filters, Configure lifecycle behavior, or AI grounding contracts.

## Validation results

| Check | Result |
|---|---|
| Vitest | PASS — 70 tests across 11 files |
| TypeScript | PASS via `pnpm run check` |
| Scoped lint | PASS |
| Production build | PASS; existing chunk-size warning remains informational |
| Local health/readiness load | PASS — 400 requests, 0% errors, p50 9.22ms, p95 43ms |
| Visual verification | PASS — dashboard and Quote Explorer remain legible; drawer evidence styles are responsive and consistent |

## Boundary and readiness

This increment uses synthetic generated quotes and synthetic control/data version identifiers only. It does not connect to Pentair systems, use Pentair data, establish production lineage, certify a production control, claim realized savings, or claim production performance.

The six historical external prerequisites remain **BLOCKED / EXTERNAL / RED**: authenticated Playwright execution with approved session state, disposable database concurrency validation, hosted Gitleaks/Trivy execution, security-owner disposition of the unresolved dependency findings, and sustained production-like API/database/ingestion soak evidence. The dependency posture remains **RED** with 48 findings, including 6 high and 1 critical. Production remains **NO-GO / NOT PRODUCTION CERTIFIED**.

## Decision

The Phase 14 increment is suitable for local demonstration of quote-level control transparency in the synthetic PoC. It is not evidence of production readiness and does not change the canonical production-readiness decision.
