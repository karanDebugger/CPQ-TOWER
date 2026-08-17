# Authenticated E2E tests

These tests require an authenticated **synthetic** test-session state file. They never log into a Pentair system and do not fabricate an authenticated result.

Create a browser storage-state file through an approved synthetic test account, then run:

```bash
E2E_RUN=true E2E_STORAGE_STATE=/absolute/path/to/synthetic-state.json E2E_ROLE=analyst pnpm test:e2e
```

Use `E2E_ROLE=admin` for the administrator navigation contract. When `E2E_RUN` is not set, the regular unit/API suite remains independent; CI should invoke this job only when the synthetic test-session secret is available. A missing session state is a configuration failure, not a passing test.
