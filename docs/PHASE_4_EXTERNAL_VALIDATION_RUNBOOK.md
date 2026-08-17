# Phase 4 External Validation Runbook

## Purpose and boundary

This runbook defines how an approved CI or test environment may execute the remaining Phase 4 validation gates. The current project remains synthetic-only. No Pentair production system, production credential, production dataset, or production infrastructure is required or permitted for these jobs.

The external-validation job is disabled unless `PHASE4_EXTERNAL_VALIDATION=true` is set as a repository or environment variable. When enabled, missing required inputs fail the job; they do not create a synthetic pass.

## Synthetic test users

The repository contains role metadata in [`e2e/fixtures/synthetic-users.ts`](../e2e/fixtures/synthetic-users.ts). It defines **Synthetic Admin** and **Synthetic Auditor** users, their permissions, expected navigation, and expected exception-transition behavior. The fixture contains no passwords, cookies, OAuth tokens, enterprise identifiers, or Pentair data.

Approved CI supplies authenticated Playwright storage state separately through `E2E_ADMIN_STORAGE_STATE_JSON` and `E2E_AUDITOR_STORAGE_STATE_JSON`. These values must represent synthetic test sessions created in the approved test environment. They must never be copied from a real enterprise account.

## Required external inputs

| Input | Type | Required for | Behavior when absent |
|---|---|---|---|
| `PHASE4_EXTERNAL_VALIDATION` | CI variable | Enabling the external job | Job remains skipped |
| `E2E_ADMIN_STORAGE_STATE_JSON` | CI secret | Admin Playwright run | Job fails closed |
| `E2E_AUDITOR_STORAGE_STATE_JSON` | CI secret | Auditor Playwright run | Job fails closed |
| `PHASE4_EPHEMERAL_DATABASE_URL` | CI secret | Database concurrency gate | Gate exits blocked |
| `PHASE4_DB_TEST_COMMAND` | CI variable | Database test command | Gate exits blocked |
| `PHASE4_SOAK_ITERATIONS` | CI variable | Sustained synthetic soak | Defaults to 10 in enabled job |
| `PHASE4_E2E_BASE_URL` | CI variable | Remote test deployment | Defaults to local server only |

## Gate sequence

The enabled job materializes the approved synthetic Admin session state, runs the authenticated Admin suite, materializes the Auditor state, and runs the Auditor suite. It then invokes the isolated-database wrapper and the sustained-soak wrapper. All test reports and load artifacts are retained with the workflow run.

The regular CI job continues to run unit tests, contract concurrency tests, lint, TypeScript validation, production build, the local health/readiness load threshold, dependency audit, Gitleaks, and Trivy. A dependency-audit or Trivy failure remains a failure; no `continue-on-error` policy is introduced.

## Status semantics

A skipped external-validation job means **BLOCKED / PENDING EXTERNAL ENVIRONMENT**. It is not a pass. A failed dependency audit, Gitleaks scan, Trivy scan, E2E suite, database gate, or soak gate remains a failure requiring remediation, review, or a documented time-bounded security-owner decision.

## Production adapter separation

The external-validation job exercises only the synthetic adapter and synthetic CPQ control-tower surfaces. It does not instantiate a production adapter. Future production-adapter contract testing must be a separate approved workstream with independent credentials, network policy, data classification, rollback, and change approval.

## References

[1]: ../docs/PHASE_4_CAPABILITY_MATRIX.md "Phase 4 capability matrix"
[2]: ../docs/DEPENDENCY_SECURITY_INVENTORY.md "Dependency security inventory"
[3]: https://pnpm.io/cli/audit "pnpm audit documentation"
[4]: https://playwright.dev/docs/auth "Playwright authentication state guidance"
