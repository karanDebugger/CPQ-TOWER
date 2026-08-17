# Phase 6 Capability Matrix

This matrix reconciles the additional Phase 6 execution brief against the frozen Phase 5 baseline. Status meanings are **GREEN** (implemented and locally validated), **YELLOW** (partial or environment-sensitive), **RED** (unresolved risk or missing gate), **BLOCKED** (requires external environment), **EXTERNAL** (requires enterprise dependency), and **DEFERRED** (intentionally postponed). The Production Capability Master Checklist remains the source of truth.

| Capability | Status | Implementation location | Validation | Remaining gap | Dependency | Next action |
|---|---|---|---|---|---|---|
| Security | GREEN/YELLOW | `server/production/rbac.ts`, `server/production/rate-limit.ts`, `server/production-hardening.test.ts`, `server/phase5-security.test.ts` | 44-test suite, TypeScript, lint, and API authorization tests pass. | Hosted threat modeling, penetration testing, and dependency disposition remain open. | Security owner and hosted runner. | Review findings and execute approved security gates. |
| Data | GREEN/YELLOW | `server/production/adapters.ts`, `server/production/ingestion.ts`, `server/db.ts` | Adapter, ingestion, lineage, quality, idempotency, retry, replay, and metrics contracts pass. | Production source contract and worker/DLQ operation. | Approved CPQ/ERP source and queue platform. | Keep production adapter disabled until approved. |
| CPQ Controls | GREEN | `server/cpq-engine.ts`, `server/production/control-governance.ts`, `server/routers.ts` (`controlEvidence`) | Rule tests and protected control-evidence API test pass; evidence includes rule/data versions, trigger reason, contributors, severity, recommendation, evaluator, and timestamp. | Effective-date execution, SoD, and database-backed concurrency drill. | Approved identity and disposable database. | Run external lifecycle/concurrency suite. |
| Intelligence | GREEN/DEFERRED | `server/cpq-engine.ts` | Deterministic anomaly, risk, Pareto, root-cause, control-effectiveness, and scenario tests pass. | Predictive ML/model registry only if a justified use case is approved. | Model governance and evaluation data. | Keep ML deferred unless justified. |
| AI | GREEN/YELLOW/DEFERRED | `server/production/ai-governance.ts`, `server/routers.ts`, AI telemetry persistence | Grounding, authorization, fallback, telemetry, and structured-output tests pass. | Provider evaluation, hallucination benchmark, human review, and production cost evidence. | Approved model/retrieval environment. | Execute AI evaluation externally; retain deterministic fallback. |
| Reliability | GREEN/YELLOW | `server/production/reliability.ts`, ingestion contracts, readiness endpoints | Timeout, backoff, circuit breaker, retry, replay, and health/readiness tests pass. | Distributed worker recovery, queue/DLQ, chaos, and failover. | Hosted runtime and queue platform. | Validate operational recovery externally. |
| Observability | GREEN/YELLOW | `server/production/observability.ts`, metrics/readiness routes | Structured logs, correlation IDs, API/ingestion/AI metrics and local load pass. | Central collector, tracing, alerts, and SLO dashboards. | Observability platform. | Configure and validate hosted telemetry. |
| DevOps | GREEN/YELLOW/RED | `.github/workflows/ci.yml`, Docker artifact, Phase 5/6 runbooks | TypeScript, 44 tests, lint, build, local load, Gitleaks configuration, Trivy configuration, and dependency artifact policy exist. | Promotion, IaC, deployment execution, and unresolved dependency findings. | Hosted CI/release governance. | Remediate or risk-accept findings before promotion. |
| Testing | GREEN/YELLOW/BLOCKED | `server/*.test.ts`, `e2e/authenticated.spec.ts`, `scripts/phase4-load.mjs`, external wrappers | 44 local tests and local health/readiness load pass. | Authenticated E2E, ephemeral DB integration, sustained soak, hosted scanner review, and backup/restore drill. | Synthetic session state, test DB, hosted runner, backup platform. | Execute blocked gates in approved environment. |
| Database | YELLOW/BLOCKED | `drizzle/schema.ts`, additive migrations, `server/db.ts`, runbooks | TypeScript and contract tests pass; no production DB claim. | Foreign keys/query plans/unique constraints/rollback/isolation/restore evidence. | Disposable/approved database. | Run migration and concurrency gate. |
| Frontend | GREEN/YELLOW | `client/src/pages/Home.tsx`, role-aware navigation, pagination/error boundary | Existing desktop/mobile verification and build pass. | Browser matrix for session expiry, keyboard accessibility, and external role fixtures. | Approved Playwright sessions. | Execute authenticated browser suite. |
| Production readiness | RED | `docs/PRODUCTION_READINESS_GATE.md`, `docs/PRODUCTION_READINESS_SCORECARD.md`, Phase 5/6 reports | Exact local evidence is recorded; no certification claim. | Critical/high dependency findings and external operational gates. | Security, identity, database, observability, backup, release owners. | Remain NO-GO until all mandatory gates pass. |

## Architecture preservation

The Phase 6 increment preserves the adapter boundary: `DataSourceAdapter → Canonical CPQ Model → Validation/Quality → Controls/Analytics → Intelligence → Control Tower`. The new control-evidence API is a permission-aware read seam over the existing synthetic canonical model; it does not activate a production connector or couple business logic to a new data source.

## References

[1]: ../../upload/pasted_content_14.txt "Phase 6 enterprise capability implementation brief"
[2]: ./PHASE_6_IMPLEMENTATION_MAP.md "Phase 6 implementation map"
[3]: ./PHASE_5_CAPABILITY_MATRIX.md "Phase 5 capability matrix"
[4]: ./PRODUCTION_READINESS_GATE.md "Production Readiness Gate"
