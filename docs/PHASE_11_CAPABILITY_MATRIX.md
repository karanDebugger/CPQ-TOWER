# Phase 11 Capability Matrix — Configure-Centric Increment

| Master domain | Phase 11 status | Evidence | Remaining status |
|---|---|---|---|
| Security / RBAC | GREEN locally | `manage:controls` protects draft creation/testing; `approve:changes` protects activation; read-only Configure remains visible without mutation permission. | Enterprise identity and authenticated E2E remain EXTERNAL/BLOCKED. |
| Data / synthetic boundary | GREEN locally | Configure derives from canonical `RULE_DEFINITIONS` and deterministic synthetic quote rows; no external source is connected. | Production data contracts remain DEFERRED. |
| CPQ controls | GREEN locally | Threshold/enabled validation, deterministic preview, active rule application, version increment, and lifecycle transitions are implemented. | Production control catalog ownership remains EXTERNAL. |
| Configuration governance | GREEN locally | Draft, testing, pending-approval, and active transitions reuse `transitionControl`; lifecycle and actor context are visible. | Formal enterprise change board remains DEFERRED. |
| Auditability | GREEN locally / YELLOW persistence | Version/audit metadata is produced; transactional persistence writes `control_versions` and `audit_events` when DB is available, with idempotent replay handling for an existing version ID. | Real database execution and restore evidence remain BLOCKED/EXTERNAL. |
| Pricing / approval behavior | GREEN synthetic model | `PRC-002` and `APR-001` previews use fields already in the synthetic quote model; configured rules affect deterministic findings. | Production price book and approval integrations remain DEFERRED. |
| Explainability | GREEN locally | Preview shows current/proposed values, affected synthetic quote count, additional approvals, lifecycle, and last modifier. | Production calibration is EXTERNAL. |
| AI | YELLOW | Existing grounded deterministic fallback remains unchanged; Configure does not add an AI dependency or unsupported explanation claims. | Configuration-aware AI retrieval is DEFERRED. |
| Reliability | GREEN local baseline | Cache invalidation after mutation, fail-closed no-database persistence, TypeScript/tests/build/load all pass. | Sustained production-like soak remains EXTERNAL. |
| Observability | YELLOW | Existing metrics, correlation, audit, and readiness seams remain intact; Configure returns persistence status. | Central hosted observability remains DEFERRED. |
| DevOps / security scanning | YELLOW/RED | Build and local checks pass; historical Gitleaks evidence retained. | Trivy execution, dependency remediation/risk acceptance, and hosted CI remain RED/EXTERNAL. |
| Testing | GREEN locally | 66 Vitest tests, TypeScript, lint, build, visual verification, and 400-request local load pass; router authorization and lifecycle regressions are included. | Authenticated E2E and isolated DB tests remain BLOCKED. |
| Database | YELLOW | Additive persistence helper uses existing schema tables and transaction conventions; local no-DB behavior is explicit. | Disposable database execution and migration/restore validation remain EXTERNAL. |
| Frontend / UX | GREEN locally | Configure navigation, responsive category list, summary/preview error-retry states, success/error action feedback, permission messaging, lifecycle actions, and cache refresh are implemented. | Enterprise accessibility audit remains DEFERRED. |
| Production decision | NO-GO | The Configure increment is synthetic-only and locally validated; final local load p95 was 28.77ms with 0% errors. Deactivation/revert are explicitly unsupported in this increment. | Production certification is not claimed. |
