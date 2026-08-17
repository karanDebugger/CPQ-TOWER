# Phase 8 Capability Matrix

This matrix reconciles the Phase 8 execution brief against the frozen Phase 7 implementation and records only the locally implemented increment. The Production Capability Master Checklist remains the single source of truth. Statuses use **GREEN**, **YELLOW**, **RED**, **BLOCKED**, **EXTERNAL**, and **DEFERRED**; no status below is a production certification.

| Master domain | Status | Phase 8 evidence | Remaining condition |
|---|---|---|---|
| Security | GREEN/YELLOW | Existing RBAC, least privilege, validation, rate limiting, secure headers, audit seams, and regression tests retained. The UI now distinguishes `DEMO-READY / NO-GO` and keeps the synthetic boundary visible. | Formal security review, dependency disposition, hosted scanner evidence, and enterprise identity remain external/RED. |
| Data | GREEN/YELLOW | Synthetic adapter, canonical model, quality, lineage, idempotency, incremental, retry/replay, and failure contracts retained without coupling the UI to source-specific records. | Production adapter, worker/queue, DLQ, and sustained ingestion validation remain EXTERNAL/BLOCKED. |
| CPQ Controls | GREEN | Versioned governance, lifecycle contracts, transactional protected mutations, evidence helper, and authorized evidence route retained. | External database concurrency and production policy review remain blocked. |
| Intelligence | GREEN/DEFERRED | Deterministic anomaly, risk, Pareto, root-cause, scenario, and explainability features retained. | Predictive ML/model registry/drift monitoring remains DEFERRED because no justified production model is available. |
| AI | GREEN/YELLOW/DEFERRED | Permission-aware grounding, structured context, deterministic fallback, prompt/model metadata, telemetry, and refusal boundary retained. | Provider evaluation, human review, retrieval infrastructure, and production cost monitoring remain external; no new dependency added. |
| Reliability | GREEN/YELLOW | Timeout/backoff/circuit-breaker contracts, health/readiness, degradation, and local load wrapper retained. | Distributed workers, queue ownership, failover, and production-like soak remain external. |
| Observability | GREEN/YELLOW | Structured request/correlation and metrics foundations retained; production readiness is now visible in the running UI. | Central export, distributed tracing, alerting, and SLO dashboards remain EXTERNAL. |
| DevOps | GREEN/YELLOW/RED | Reproducible build, tests, type checks, lint, build, scan configuration, rollback artifacts, and Phase 8 documentation retained. | Dependency audit remains RED at 48 findings, including 6 high and 1 critical; hosted runner/release promotion remain external. |
| Testing | GREEN/YELLOW/BLOCKED | 50 Vitest tests pass, including six Phase 8 readiness/UI behavior contract tests. Existing E2E, concurrency, Gitleaks/Trivy, and soak wrappers remain fail-closed where prerequisites are absent. | Authenticated E2E, ephemeral DB, hosted scans, and production-like soak require external environment inputs. |
| Database | YELLOW/BLOCKED | Relational schema, additive indexes, transaction boundaries, and database gate wrapper retained. | Migration rehearsal, query-plan evidence, foreign-key policy, concurrent DB execution, backup/restore remain external. |
| Frontend | GREEN/YELLOW | Added readiness badge with tooltip, actionable root-cause/exception shortcuts, filter/search pagination reset, keyboard-reachable quote rows, focus styling, and explicit empty state. Existing responsive layout and role-aware navigation retained. | Full authenticated role-session browser evidence and accessibility matrix remain external. |
| Production readiness | RED / NO-GO | Local validation passed: TypeScript, 50 tests, scoped lint, production build, and 400-request health/readiness load with 0% errors and 27.51ms p95. | No production certification; unresolved dependency findings and external gates remain. |

## Preserved architectural boundary

The Phase 8 increment did not replace the adapter chain. Synthetic records still flow through the canonical model, quality/lineage, controls, analytics, intelligence, API, and role-aware UI layers. The production adapter remains an abstraction seam and is not connected.
