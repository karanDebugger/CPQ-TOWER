# Phase 5 Implementation Map

## Baseline and guardrails

The frozen Phase 4 checkpoint remains the baseline. The synthetic adapter, canonical CPQ model, stable analytics/UI, existing hardening, dependency evidence, and external-validation configuration will be preserved. No Pentair production systems, production data, production credentials, or production infrastructure will be accessed. No validation result will be claimed without execution evidence.

## Capability disposition

| Workstream | Frozen status | Phase 5 disposition | Local action |
|---|---|---|---|
| Security | GREEN/YELLOW/RED | Strengthen locally where deterministic; preserve unresolved dependency/security gates | Add negative API/security regression coverage where existing contracts support it; keep dependency and scanner gates fail-closed. |
| Data/connectors | GREEN/YELLOW | Preserve adapter interchangeability and ingestion contracts | Add traceability documentation and deterministic source/version semantics; do not build a real connector. |
| Database | YELLOW/BLOCKED | Close only safe schema/documentation gaps locally | Add migration/rollback validation harnesses that are database-independent or fail closed; do not fabricate DB integration evidence. |
| Controls/workflow | GREEN/YELLOW | Strengthen deterministic lifecycle evidence | Add explicit lifecycle/authorization contract coverage only where current state machine supports it; do not invent unsupported UI workflow. |
| Intelligence | GREEN | Preserve deterministic intelligence | Document predictive ML as deferred unless a justified model scope exists. |
| AI | GREEN/YELLOW | Preserve grounded fallback and telemetry | Add evaluation-contract documentation and tests for authorization/fallback semantics if locally supported; do not fabricate provider or cost results. |
| Reliability | GREEN/YELLOW/RED | Preserve contracts; document operational blockers | Keep worker/DLQ/chaos/restore requirements external. |
| Observability | YELLOW/RED | Preserve local metrics and logging seams | Document hosted tracing/alerts/SLO requirements; do not claim collector operation. |
| Frontend | GREEN/YELLOW | Preserve UX and role-aware behavior | Add only test/configuration evidence for denied/error/session states; avoid redesign. |
| Testing | YELLOW/BLOCKED | Expand deterministic local harnesses; keep external runs blocked | Add test matrix/reporting configuration for negative auth, migration, data-quality, and AI evaluation contracts. |
| DevOps | YELLOW/RED | Strengthen CI and runbooks | Add deployment/rollback and backup/restore runbooks plus exact external gate commands. |
| Dependency security | RED | Continue evidence-based targeted remediation only | Keep the 1 critical and 6 high findings visible; no blind upgrades or suppression. |

## Local implementation scope

The justified additive scope is: a normalized Phase 5 status taxonomy and capability traceability; deterministic security and authorization regression contracts; migration and backup/restore runbook/configuration that fail closed when infrastructure is absent; explicit CI test-matrix/artifact wiring for integration, data-quality, AI evaluation, and database gates; and updated reports for exact executed versus blocked evidence.

The following remain external or intentionally deferred: enterprise identity provisioning; authenticated E2E execution with approved sessions; disposable production-like database tests; hosted Gitleaks/Trivy review; sustained production-scale load; background worker/DLQ operation; centralized tracing/SLOs; formal penetration testing; backup/restore execution; production adapter activation; predictive ML/model registry; and production AI evaluation/provider cost validation.

## Change-control rule

No architectural rewrite or speculative feature is justified by the brief. Each additive change must preserve the synthetic demo, remain compatible with the production-adapter interface, add or update deterministic tests, and update the master checklist and readiness documentation.

## References

[1]: ../../upload/pasted_content_13.txt "Phase 5 production hardening and deployment-readiness brief"
[2]: ./PRODUCTION_READINESS_GATE.md "Frozen Phase 4 Production Readiness Gate"
[3]: ./PHASE_4_CAPABILITY_MATRIX.md "Frozen Phase 4 capability matrix"
[4]: ./PHASE_4_EXTERNAL_VALIDATION_RUNBOOK.md "Phase 4 external validation runbook"
