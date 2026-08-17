# Phase 8 Implementation Plan

## Decision principle

Phase 8 is an incremental implementation phase against the frozen Phase 7 application. The existing synthetic adapter, canonical model, deterministic controls/analytics, RBAC seams, AI fallback, reliability contracts, CI configuration, and production-readiness taxonomy remain unchanged. No real Pentair system, production credential, customer data, hosted security result, or enterprise identity integration will be introduced.

## Capability classification

| Phase 8 area | Current Phase 7 status | Phase 8 decision |
|---|---|---|
| Security and API abuse protection | GREEN/YELLOW: rate limiting, validation, headers, permissions, audit seams exist | Strengthen observable rate-limit behavior and regression coverage only if a confirmed gap exists; no identity fabrication. |
| Data and ingestion | GREEN/YELLOW: adapter seams, validation, lineage, idempotency, retry/replay contracts exist | Preserve production adapter abstraction; add only contract-level recovery/quality evidence where code gaps are confirmed. |
| CPQ controls | GREEN: versioned governance, lifecycle, protected mutations, evidence helper exist | Preserve trigger semantics; improve UI evidence access and lifecycle visibility only where currently absent. |
| Intelligence | GREEN/DEFERRED: deterministic anomaly/risk/Pareto; predictive ML deferred | Do not add predictive ML. |
| AI | GREEN/YELLOW: permission-aware grounding, deterministic fallback, metadata, telemetry | Preserve secure assistant path; do not add external dependency or broaden public unauthorized assistant behavior without a concrete requirement. |
| Reliability/observability | GREEN/YELLOW: contracts, health/readiness, metrics, correlation IDs exist | Surface operational status in the running UI; retain centralized tracing/alerts as EXTERNAL. |
| DevOps/testing/database | GREEN/YELLOW/BLOCKED: CI and wrappers exist; external gates remain unavailable | Improve local test scripts/artifacts only when needed; do not claim hosted execution or backup/restore drills. |
| Frontend | GREEN/YELLOW: role-aware nav, pagination, loading/error shell, synthetic labels exist | Implement confirmed UI gaps: readiness visibility, accessible table interactions, empty/error states, filter-page reset, and actionable navigation controls. |

## Selected product increments

The smallest coherent product increment is a **readiness-aware, resilient Control Tower shell**. It will expose the current synthetic/demo boundary and readiness decision in the running UI, connect existing dashboard shortcut buttons to their corresponding views, make quote-table rows keyboard reachable, reset pagination when filters/search change, and provide explicit empty/error/retry states for the operational queue. Focused tests will cover the pure UI-facing status model and any touched server contracts; existing server behavior will not be rewritten.

## Intentionally external or deferred

Enterprise identity provisioning, real CPQ/ERP connectors, production data, hosted CI, centralized observability, security-owner dependency risk acceptance, formal security review, production backup/restore, and sustained production-like soak remain **EXTERNAL/BLOCKED**. Predictive ML remains **DEFERRED**. Passing local tests cannot change the **NO-GO / NOT PRODUCTION CERTIFIED** decision.

## Validation sequence

After implementation, run the full Vitest suite, TypeScript validation, scoped lint, production build, local health/readiness load, and visual desktop/mobile verification. Update the Phase 8 capability matrix and implementation report with exact results and the unchanged external blockers.
