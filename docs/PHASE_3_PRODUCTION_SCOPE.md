# Phase 3 Production Transformation Scope

## Purpose

This increment converts the Phase 2 synthetic PoC into a **production-oriented architecture** without claiming production deployment, Pentair integration, security certification, compliance, or realized business outcomes. The synthetic generator remains the default demo adapter.

## Implemented in this increment

| Capability | Implementation boundary |
|---|---|
| Canonical data-source architecture | `server/production/adapters.ts` defines `DataSource`, `SyntheticAdapter`, validation, lineage metadata, and ingestion reports. CPQ and ERP connectors are interfaces only. |
| Role/permission model | `server/production/rbac.ts` defines enterprise roles and permission checks. Existing OAuth/session identity remains the authentication provider. |
| Exception workflow contract | `server/production/workflow.ts` defines a validated lifecycle state machine and immutable audit-event shape. |
| Scenario governance metadata | Scenario outputs now carry IDs, creator context, timestamp, calculation version, assumptions, and reproducibility metadata. |
| Health and observability | `/healthz` and `/readyz` endpoints report process, adapter, and database configuration status without exposing secrets. |
| Production documentation | This scope, scorecard, environment guidance, and limitations are updated to distinguish demo-ready from production-deployed. |

## Deliberately not claimed

Real CPQ/ERP connectors, database-backed exception mutations, full user provisioning for seven enterprise roles, production authorization policy configuration, secret rotation, CI/CD deployment, container security certification, distributed tracing, load validation, backup/recovery execution, and Pentair production access remain blocked on environment credentials, security review, infrastructure ownership, and approved data contracts.

The correct status after this increment is **demo-ready with production-oriented architecture seams**, not production-ready or production deployed.
