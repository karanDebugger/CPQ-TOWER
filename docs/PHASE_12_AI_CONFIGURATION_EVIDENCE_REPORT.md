# Phase 12 Configuration-aware AI Evidence Report

## Objective

This implementation brief required continuing from the Phase 11 Configure baseline with actual local implementation while keeping the six historical external prerequisites **BLOCKED / EXTERNAL / RED**. The selected local increment makes active configuration evidence available to the existing grounded AI Assistant without adding a duplicate engine or weakening authorization.

## Implemented behavior

The protected `assistantSecure` procedure now retrieves structured configuration evidence through the existing `view:analytics` permission boundary. Evidence includes the active control ID and name, version, lifecycle, threshold, observed synthetic quote value, deterministic control decision, quote ID, and an explicit synthetic-only marker. The evidence is derived from the current in-memory Configure rules and the existing deterministic control evaluator.

When the optional LLM path is unavailable or fails, the deterministic fallback now recognizes configuration-oriented questions and explains the applicable active rule, version, threshold, observed value, decision, and synthetic/modelled boundary. When the optional LLM path is enabled, the same structured evidence is included in the authorized grounding payload and prompt context. No configuration evidence is exposed to unauthenticated callers.

## Validation evidence

| Check | Result |
|---|---|
| TypeScript | PASS — `pnpm check` |
| Focused AI/router regression | PASS — 21 tests across router and hardening suites |
| Full Vitest suite | PASS — 68 tests across 10 files |
| Scoped lint | PASS — Prettier check |
| Production build | PASS — Vite and server bundle completed; existing chunk-size warning remains informational |
| Local health/readiness load | PASS — 400 requests, 0% errors, p50 7.78ms, p95 50.97ms |
| Visual verification | PASS — existing dashboard/AI presentation remains legible and synthetic status labels remain visible |

## Security and boundary decision

The feature reuses the existing permission-aware `authorizedGrounding` contract and records AI telemetry through the existing persistence path. It does not claim production configuration semantics, real Pentair data, real organizational approvers, or causal explanations. The deterministic fallback remains mandatory when LLM infrastructure is unavailable.

The project remains **DEMO-READY / RED / NO-GO / NOT PRODUCTION CERTIFIED**. Enterprise identity, authenticated E2E, isolated database execution, hosted Gitleaks/Trivy, dependency risk acceptance, sustained production-like soak, backup/restore, central observability, production connectors, and formal security review remain **BLOCKED / EXTERNAL / RED / DEFERRED**.
