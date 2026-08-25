# Phase 5 Backup, Restore, and Migration Rollback Runbook

## Status

**BLOCKED / EXTERNAL ENVIRONMENT REQUIRED.** This runbook is configuration and procedure only. No production backup, restore drill, or recovery claim has been made. The synthetic PoC database must not be treated as a production backup target.

## Scope

The recovery scope includes the relational schema and business evidence required to reconstruct a CPQ Control Tower environment: ingestion job state, lineage, quality results, exception state, immutable audit/workflow events, control versions and approvals, scenario metadata, AI telemetry metadata, and application configuration references. Secrets are not stored in database backups; they remain environment-managed and must be rotated or re-provisioned separately.

## Required policy decisions

| Item | Placeholder requiring owner decision |
|---|---|
| Backup frequency | Define RPO and schedule for the approved database platform. |
| Retention | Define daily/weekly/monthly retention and legal/data-governance constraints. |
| Encryption | Require provider-managed or customer-managed encryption at rest and in transit. |
| Recovery objective | Define RTO, recovery region, and acceptable data loss. |
| Verification | Require restore checksum, row-count, schema-version, and application health checks. |
| Access control | Restrict backup access to approved operators and record access audit events. |
| Deletion | Define retention expiry and secure deletion policy. |

## Procedure in an approved test environment

1. Record the application version, schema migration version, database engine/version, and configuration fingerprint.
2. Create an encrypted database snapshot or logical backup using the approved platform tooling.
3. Store the backup in the approved isolated backup location and record its identifier, timestamp, checksum, retention expiry, and operator.
4. Provision a disposable restore target using the same engine/version and apply no unreviewed schema changes.
5. Restore the backup, verify schema version and referential integrity, and execute the migration verification suite.
6. Run application health/readiness, deterministic KPI, ingestion-lineage, exception-workflow, audit-integrity, and control-evaluation checks against the restored target.
7. Record elapsed restore time, row counts, checksums, failed checks, and deviations.
8. Destroy the disposable restore target according to approved test-data deletion policy.

## Migration rollback procedure

Migrations must be additive or have an explicitly reviewed rollback plan. Before applying a migration, capture a backup/snapshot and record the migration identifier. If validation fails, stop promotion, preserve logs, restore the previous target or apply the reviewed down-migration where safe, re-run health/readiness and integrity checks, and record the incident. Destructive production migration or rollback is not authorized by this PoC.

## Current evidence

The project has schema definitions, additive index migration evidence, transaction contracts, health/readiness endpoints, and local tests. It does not have an approved production database, backup platform, restore target, executed recovery drill, or signed RPO/RTO policy. Those items remain **BLOCKED / EXTERNAL**.

## References

[1]: ./PHASE_4_CAPABILITY_MATRIX.md "Phase 4 capability matrix"
[2]: ./PRODUCTION_READINESS_GATE.md "Production Readiness Gate"
[3]: ./PHASE_5_IMPLEMENTATION_MAP.md "Phase 5 implementation map"
