# Dependency Security Remediation Record

## Current evidence

On 17 August 2026, `pnpm audit --audit-level high` reported **140 vulnerabilities**: 49 high and 3 critical across the full dependency graph. After upgrading the directly identified tRPC, Axios, nanoid, and Drizzle ORM paths, the production-only audit reports **48 vulnerabilities**: 6 high and 1 critical, plus 32 moderate and 9 low. The remaining latest high-severity path includes `recharts@2.15.4` through `lodash@4.17.21`. The CI gate remains fail-closed; these findings are not ignored, downgraded, or treated as certification evidence.

## Implemented controls

The CI workflow runs dependency audit after tests, type checking, build, and the local load threshold. It writes a JSON audit artifact before returning the audit exit code. A local Gitleaks scan completed with **no leaks found**. A local Trivy filesystem scan was executed from the official release binary and **failed** on high-severity dependency findings, including vulnerable `@trpc/server` and `axios` paths. The failure is retained as security evidence; it is not converted into a pass.

## Remediation policy

The remediation increments upgraded `@trpc/server`, `@trpc/client`, and `@trpc/react-query` to 11.18.0, Axios to 1.19.0, nanoid to 5.1.16, and Drizzle ORM to 0.45.2; the application check, tests, and production build remained passing. The next dependency increment must group remaining findings by direct dependency and exploitability, update direct packages first, regenerate the lockfile, rerun the full test/check/build suite, and review transitive findings for reachable production paths. A high or critical finding may be closed only by a patched dependency, removal of the dependency path, or a documented security-owner risk acceptance with expiry. The audit gate must not be changed to `continue-on-error` as a substitute for remediation.

## Boundary

This record is a project security-control artifact. It does not claim a completed security review, penetration test, software bill of materials approval, or production certification.

A Recharts 3.10.1 upgrade was evaluated and reverted because the stable chart wrapper produced TypeScript incompatibilities in `client/src/components/ui/chart.tsx` (tooltip and legend prop contracts). Recharts 2.15.4 was restored and TypeScript validation passed. The Recharts/Lodash path therefore remains an explicit remediation item requiring a dedicated chart-wrapper migration, not a silent package-only change.
