# Dependency Security Remediation Record

## Current evidence

On 17 August 2026, `pnpm audit --audit-level high` reported **140 vulnerabilities**: 49 high and 3 critical across the full dependency graph. The production-only audit reported **81 vulnerabilities**: 21 high and 1 critical. The CI gate remains fail-closed; these findings are not ignored, downgraded, or treated as certification evidence.

## Implemented controls

The CI workflow runs dependency audit after tests, type checking, build, and the local load threshold. It writes a JSON audit artifact before returning the audit exit code. A local Gitleaks scan completed with **no leaks found**. A local Trivy filesystem scan was executed from the official release binary and **failed** on high-severity dependency findings, including vulnerable `@trpc/server` and `axios` paths. The failure is retained as security evidence; it is not converted into a pass.

## Remediation policy

The next dependency increment must group findings by direct dependency and exploitability, update direct packages first, regenerate the lockfile, rerun the full test/check/build suite, and review transitive findings for reachable production paths. A high or critical finding may be closed only by a patched dependency, removal of the dependency path, or a documented security-owner risk acceptance with expiry. The audit gate must not be changed to `continue-on-error` as a substitute for remediation.

## Boundary

This record is a project security-control artifact. It does not claim a completed security review, penetration test, software bill of materials approval, or production certification.
