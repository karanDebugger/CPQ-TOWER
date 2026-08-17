# Phase 9 Capability Matrix

Phase 9 is an additive continuation of the frozen Phase 8 implementation. The matrix below reconciles the execution brief with the Production Capability Master Checklist. **GREEN** means implemented and locally validated in the synthetic application; it does not mean production certification.

| Master category | Status | Phase 9 evidence | Remaining gap or boundary |
|---|---|---|---|
| Security | GREEN/YELLOW | Existing RBAC, permission-aware routes, secure headers, rate limits, validation, telemetry boundary, and Phase 5–8 regressions retained. No new permission or mutation bypass added. | Dependency findings, hosted scans, formal security review, identity provisioning remain RED/EXTERNAL. |
| Data | GREEN/YELLOW | Synthetic adapter and canonical data/quality/lineage path retained. Explorer sorting uses the existing typed `quotePage` procedure. | Production adapter, production ingestion, queue/DLQ, and sustained database evidence remain EXTERNAL/BLOCKED. |
| CPQ Controls | GREEN | Versioned control governance, evidence helper, lifecycle contracts, and protected mutations retained. | Full external database concurrency and production control-policy review remain blocked. |
| Intelligence | GREEN/YELLOW | Deterministic risk, anomaly, Pareto, root cause, scenarios, decision support, and metric drill-down retained. | Predictive ML remains DEFERRED; category-to-record root-cause handoff remains a future local increment. |
| AI | GREEN/YELLOW | Grounded synthetic context, permission-aware secure route, deterministic fallback, output validation, telemetry, and refusal boundary retained. | Provider evaluation, retrieval infrastructure, human review, and production model evidence remain external/deferred. |
| Reliability | GREEN/YELLOW | Existing readiness/health, bounded retry/degradation contracts, filter reset, explicit empty states, and local load wrapper retained. | Distributed workers, failover, DLQ, and production-like soak remain EXTERNAL. |
| Observability | GREEN/YELLOW | Request/correlation and metrics foundations retained; readiness and synthetic boundary remain visible in UI. | Central export, alerting, tracing, and SLO dashboards remain EXTERNAL. |
| DevOps | GREEN/YELLOW/RED | TypeScript, tests, lint, build, documentation, and CI-ready security scaffolding pass locally. | Dependency audit remains RED at 48 findings, including 6 high and 1 critical. Hosted release controls remain external. |
| Testing | GREEN/YELLOW/BLOCKED | **55 Vitest tests** pass across 8 files, including Phase 9 metric/sort/empty-state contracts. | Authenticated E2E, isolated DB, hosted Gitleaks/Trivy, and sustained soak remain BLOCKED/EXTERNAL. |
| Database | YELLOW/BLOCKED | Existing schema, transaction boundaries, indexes, and typed server query contract retained. | Ephemeral database concurrency, migration rehearsal, backup/restore, and query-plan evidence remain external. |
| Frontend | GREEN/YELLOW | Added actionable KPI cards, sortable Explorer headers, explicit exception empty state, preserved keyboard rows/focus, filter reset, readiness visibility, and role-aware navigation. | Full browser-session accessibility and authorization evidence remain external. |
| Production readiness | RED / NO-GO | TypeScript, 55 tests, lint, build, visual verification, and 400-request local load passed with 0% errors and 25.99ms p95. | No production certification; external gates and dependency findings remain unresolved. |

## Preserved boundary

No real Pentair system, production credential, customer information, or production adapter connection was used. All displayed records, KPI values, control outcomes, decisions, and AI answers remain synthetic or modelled.
