# Phase 3 Operational Runbook

## Local verification

Run `pnpm test`, `pnpm check`, and `pnpm build` from the project root. The current suite covers authentication logout, core CPQ analytics, API contracts, adapters, RBAC, workflow transitions, and scenario reproducibility. The development server exposes `/healthz` for process health and `/readyz` for configuration readiness.

## Data ingestion boundary

The default source is `SyntheticAdapter(count=10000, seed=42)`. `CPQAdapter` and `ERPAdapter` intentionally throw a configuration error until an approved connector implementation and credentials are supplied. All source rows must pass required-field, timestamp, range, duplicate, and canonical-model validation before business analytics are applied.

## Authentication and authorization

Manus OAuth/session handling remains the authentication provider. The Phase 3 permission middleware maps the legacy `user/admin` persistence roles to `CPQ Analyst/Administrator` enterprise roles for the demo. Production role provisioning, identity-provider group mapping, and policy review are required before real data access.

## Database changes

The additive migration creates `exceptions`, `audit_events`, and `scenario_runs` tables. No synthetic records are inserted by the migration. Production workflow mutations must use transactions, append immutable audit events, enforce permissions, and preserve previous state.

## Incident handling

If the optional LLM is unavailable, the deterministic grounded assistant remains active. If a configured CPQ/ERP adapter fails, the application must retain the synthetic demo adapter and expose the ingestion error through the adapter report rather than silently using partial data. Health checks do not expose credentials.

## Deployment boundary

`docker/Dockerfile.poc` is a local, multi-stage, non-root artifact with a health check. The managed Node deployment path does not require a root Dockerfile for this plain Node application. No production deployment, security certification, backup drill, or Pentair integration is claimed.
