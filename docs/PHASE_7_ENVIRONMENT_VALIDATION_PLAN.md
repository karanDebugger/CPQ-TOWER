# Phase 7 Environment-Enabled Validation Plan

## Purpose and boundary

Phase 7 is an execution plan for validating the CPQ Control Tower foundation in an approved environment using synthetic inputs only. It is not a production deployment plan and does not authorize connection to Pentair systems, customer records, enterprise identity, or operational CPQ/ERP endpoints. Every result must be labelled **synthetic**, **modelled**, or **environment validation evidence** as applicable.

## Gate execution packets

| Gate | Required input | Command/configuration | Evidence to retain | Passing condition | Current status |
|---|---|---|---|---|---|
| Authenticated Admin/Auditor E2E | Approved Playwright storage-state files for synthetic Admin and Auditor users; approved base URL | `E2E_RUN=true E2E_STORAGE_STATE=... pnpm test:e2e` or the CI workflow path | Playwright HTML report, trace on failure, browser/version, commit, session fixture metadata | Allowed Admin control mutation succeeds; Auditor mutation is forbidden; dashboard, Explorer, pagination, and role-aware navigation pass | BLOCKED / EXTERNAL |
| Ephemeral database concurrency | Disposable MySQL/TiDB URL, migration permissions, isolated schema, teardown policy | `DB_GATE_RUN=true TEST_DATABASE_URL=... pnpm test:db-gate` | Migration log, schema hash, isolation level, concurrent mutation results, cleanup proof | Exception, control, and ingestion mutations preserve uniqueness, transaction, audit, and idempotency invariants under concurrency | BLOCKED / EXTERNAL |
| Dependency security disposition | Current `pnpm audit --prod --json`, package lock, security owner, compatibility test environment | Review `docs/DEPENDENCY_SECURITY_INVENTORY.md`; remediate or record owner-approved risk acceptance | Before/after audit, advisories, package diffs, compatibility tests, owner/date/expiry for any acceptance | No unresolved critical/high finding without formal owner decision and expiry; gates remain fail-closed otherwise | RED / EXTERNAL |
| Hosted secret/container scans | CI runner with Gitleaks and Trivy, repository checkout, approved artifact policy | CI workflow Gitleaks and filesystem/container Trivy jobs | Raw scanner SARIF/JSON, image digest, base image, allowlist review, remediation tickets | No unreviewed secret; all high/critical container findings remediated or formally accepted | BLOCKED / EXTERNAL |
| Sustained API/database/ingestion soak | Approved synthetic dataset, disposable DB, queue/worker runtime if enabled, workload duration and SLO thresholds | `SOAK_RUN=true ... pnpm test:soak` with the documented wrapper | Time-series latency/error/resource report, DB locks/deadlocks, ingestion retry/DLQ counts, run configuration | Thresholds met for the agreed duration with no integrity loss, unbounded retries, or unexplained error spike | BLOCKED / EXTERNAL |

## Execution order

The gates should be executed in dependency order. First prepare the synthetic identities, disposable database, CI runner, and scanner tools. Then run database migration and concurrency tests, followed by authenticated browser tests. Dependency and container findings should be reviewed before any soak run, because a security-blocked artifact must not be promoted. Finally run sustained API/database/ingestion soak and reconcile the Production Readiness Gate.

## Fail-closed rules

A missing environment variable, missing session-state file, unavailable scanner, non-disposable database, or failed security gate is a **blocked or failed result**, never a pass. Do not create fake session cookies, suppress vulnerabilities, replace hosted scanner output with assumptions, or reclassify a local health smoke test as production-scale performance evidence.

## Required decision record

For every gate, record the commit/version, environment identifier, synthetic dataset seed and size, operator, UTC start/end time, tool versions, configuration, result, deviations, and owner disposition. If a gate is not executed, record the exact missing prerequisite and retain the status as **BLOCKED**, **EXTERNAL**, **RED**, or **DEFERRED**.

## Phase 7 exit decision

The project may move from **NO-GO** only after the mandatory security, identity, database, reliability, observability, and recovery gates are executed and reviewed by the appropriate owners. Passing local tests alone does not constitute production certification.
