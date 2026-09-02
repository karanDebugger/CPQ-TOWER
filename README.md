# CPQ Control Tower

> **Synthetic enterprise CPQ control plane for quote-to-cash risk, value leakage, pricing governance, and operational traceability.**

[![Status: Demo-ready](https://img.shields.io/badge/status-demo--ready-0f766e)](#project-status)[![Production: No-go](https://img.shields.io/badge/production-NO--GO-b91c1c)](#production-boundary)[![Data: Synthetic only](https://img.shields.io/badge/data-synthetic%20only-2563eb)](#synthetic-only-boundary)[![License: MIT](https://img.shields.io/badge/license-MIT-111827)](./package.json)

CPQ Control Tower is a research-led, production-oriented proof of concept for making quote-to-cash leakage, control exceptions, pricing risk, approval friction, and quote traceability visible in one operating surface. It combines executive analytics, quote exploration, exception management, configuration, deterministic decision support, governed controls, AI grounding boundaries, and an enterprise upgrade cockpit.

The project is intentionally designed as an **engineering foundation**, not as a claim about any real company’s internal systems. All business records, KPI values, pricing values, control outcomes, forecasts, scenarios, and AI outputs are synthetic or modelled.

## Recent changes

| Date | Change |
| --- | --- |
| 2026-09-02 | **Fix: AI assistant "Please login (10001)" error** — the AI Assistant view now calls the public `cpq.assistant` tRPC procedure instead of the auth-gated `cpq.assistantSecure`. The assistant works without a login session in demo/PoC mode while returning grounded deterministic fallback answers. |
| 2026-09-02 | **Local setup: `.env` documentation** — expanded the Local Setup section with a full environment-variable reference table and a minimal `.env` starter so the dev server can be started without any external dependencies. |

## Project status

The current release is **demo-ready within the synthetic PoC boundary**. It is not production-ready and is not production-certified. No Pentair production system, customer record, internal price book, production order system, or real operational dataset is connected to this repository. The canonical status record is maintained in [`docs/PRODUCTION_READINESS_GATE.md`](./docs/PRODUCTION_READINESS_GATE.md).

| Area | Current status |
| --- | --- |
| Product demonstration | Ready for local stakeholder review |
| Data | Synthetic/modelled only; deterministic generator and adapter seams |
| Core CPQ journey | Configure → Price → Quote → Approval → Simulated Order handoff |
| Analytics | Dashboard, KPI lineage, Pareto/root-cause, scenario and business-case views |
| Governance | Protected controls, exception workflow, approval semantics, audit labels |
| AI | Grounded deterministic fallback; public `cpq.assistant` endpoint requires no login; `cpq.assistantSecure` available for authenticated role-scoped access |
| Production certification | **Not claimed** |
| External validation | Authenticated E2E, isolated database, hosted scans, security disposition, and sustained soak remain blocked or externally gated |

## What the application demonstrates

### Executive Control Tower

The dashboard presents the active synthetic KPI scope separately from the total synthetic dataset. It includes exception rate, quote cycle time, First-Time-Right, rework rate, approval aging, quote-to-order correlation, leakage trends, and drill-down paths into operational views.

### Quote Explorer and Quote Control Workbench

Quote Explorer provides server-backed filtering, pagination, sorting, empty states, keyboard-accessible quote rows, and quote evidence. The Quote Control Workbench extends the quote detail experience with:

- transparent pricing waterfalls with list price, discount, net price, cost, margin, and price-version context;

- chronological quote trace events from configuration through approval and simulated order handoff;

- governed exception operations such as triage, assignment, action request, resolution, and closure semantics;

- controlled scenario comparisons for discount, margin, risk, approval aging, and order-readiness deltas;

- explicit synthetic/modelled labels and a fail-closed future production-adapter boundary.

### Exception Center

The Exception Center exposes governed synthetic exception triage while preserving role and permission boundaries. It is designed to demonstrate how a control tower can move from detection to controlled action without silently mutating production records.

### Configure workspace

Configure is a working synthetic product-configuration surface rather than a static form. It supports deterministic option rules, required-field validation, incompatibility and dependency checks, explicit VALID/WARNING/INVALID/INCOMPLETE states, a live pricing breakdown, revision identity, and the downstream Configure → Quote → Approval → simulated Order journey.

### Intelligence and decision support

Decision Support, Root Cause/Pareto, Business Case, and Simulated Pilot views provide explainable synthetic analytics. Results are diagnostic and modelled. They do not establish causality, realized savings, or actual operational performance.

### Enterprise Cockpit

The Enterprise Cockpit contains the locally implementable enterprise-upgrade foundations:

| Foundation | Demonstrated behavior | Deliberate boundary |
| --- | --- | --- |
| Rule authoring | Admin-only synthetic draft control with `DRAFT` lifecycle | No production activation or durable production persistence |
| Approval matrix | Synthetic routes for margin floor, high discount, and critical exceptions | No enterprise SSO or segregation-of-duties enforcement |
| Role workspaces | Sales, Approver, Admin, Auditor, and Executive workspace labels | Authenticated role-session evidence remains external |
| Saved views | Reusable synthetic exception views | Bulk mutation remains fail-closed |
| AI evaluation | Deterministic grounded-answer, citation, refusal, unsupported-answer, and latency summary | Not production model certification |
| Forecasting | Three-period synthetic exception and approval projections | Modelled, not realized performance |
| Intervention simulation | Threshold-tightening comparison | Non-causal and not a savings commitment |

## Core operating journey

The application can be demonstrated through the following path:

1. Open the Executive Dashboard and explain the difference between the 10,000 synthetic records and the active KPI/pilot scope.

1. Open Quote Explorer and filter or sort the synthetic quote population.

1. Open a quote to inspect evidence, price waterfall, trace timeline, exception state, and scenario comparison.

1. Navigate to Exception Center and perform a protected synthetic triage action when authorized.

1. Open Configure, select a valid product configuration, and review validation and deterministic pricing output.

1. Create a synthetic quote from the valid configuration.

1. Request approval as an Admin-controlled workflow, approve or reject the pending quote, and inspect the actor and audit trace.

1. Hand an approved quote to the simulated order state; no real order is created.

1. Review Decision Support, Root Cause/Pareto, Controls, AI Assistant, Simulated Pilot, Business Case, and Data & Methodology for the analytical and governance context.

1. Open Enterprise Cockpit to review the remaining locally modelled upgrade foundations and their production boundaries.

## Architecture

The project uses a React and TypeScript frontend with a tRPC/Express server, shared contracts, Drizzle schema support, deterministic synthetic adapters, and Vitest regression coverage.

```
┌────────────────────────────────────────────────────────────────────┐
│ React 19 + Tailwind 4 frontend                                     │
│ Dashboard · Explorer · Configure · Workbench · Controls · Cockpit  │
└───────────────────────────────┬────────────────────────────────────┘
                                │ typed tRPC procedures
┌───────────────────────────────▼────────────────────────────────────┐
│ Express + tRPC server                                               │
│ Auth · RBAC · KPI engine · quote journey · governance · AI boundary │
└───────────────────────────────┬────────────────────────────────────┘
                                │ shared contracts
┌───────────────────────────────▼────────────────────────────────────┐
│ Synthetic adapter and deterministic domain contracts                │
│ Quotes · pricing · controls · timelines · scenarios · forecasts     │
└───────────────────────────────┬────────────────────────────────────┘
                                │ future seams, not activated here
┌───────────────────────────────▼────────────────────────────────────┐
│ Production adapter · durable event store · SSO/SoD · observability  │
│ queue/DLQ · hosted security gates · approved data sources            │
└────────────────────────────────────────────────────────────────────┘
```

### Key directories

| Path | Purpose |
| --- | --- |
| `client/src/pages/Home.tsx` | Main application shell and product surfaces |
| `client/src/components/` | Reusable dashboard, layout, and UI components |
| `server/routers.ts` | Typed server procedures and authorization boundaries |
| `shared/` | Domain contracts shared between server and client |
| `drizzle/` | Database schema and migration configuration |
| `server/*.test.ts` | Deterministic regression and hardening tests |
| `docs/` | Readiness gates, capability matrices, phase reports, and runbooks |
| `scripts/` | Local validation and synthetic load/readiness harnesses |

## Technology stack

The current application uses React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, Express 4, tRPC 11, Drizzle ORM, MySQL/TiDB-compatible database tooling, Vitest, Playwright configuration, Recharts, Radix UI primitives, and pnpm. The exact dependency versions are defined in [`package.json`](./package.json) and [`pnpm-lock.yaml`](./pnpm-lock.yaml).

## Local setup

### Prerequisites

Install Node.js 22 or a compatible current Node.js runtime, pnpm 10, and a MySQL/TiDB-compatible database if you need to exercise database-backed paths. The local synthetic demo can be reviewed with the repository’s configured environment and development server.

### Install dependencies

```bash
pnpm install
```

### Configure environment

Create a `.env` file in the project root. The minimum required for local development is:

```env
JWT_SECRET=dev-local-secret-change-in-production
NODE_ENV=development
PORT=3000
```

Do not commit credentials or `.env` files containing secrets to the repository. For the full list of supported variables see the table below.

| Variable | Required | Purpose |
| --- | --- | --- |
| `JWT_SECRET` | Yes | Signs and verifies session cookies |
| `PORT` | No (default `3000`) | HTTP server port; auto-increments if busy |
| `DATABASE_URL` | No (demo works without it) | MySQL/TiDB connection string for user persistence |
| `OAUTH_SERVER_URL` | No (demo works without it) | OAuth provider base URL for login flows |
| `VITE_APP_ID` | No | App ID for OAuth client matching |
| `OWNER_OPEN_ID` | No | Seed open ID for the owner user |
| `BUILT_IN_FORGE_API_URL` | No | Base URL of the Forge LLM gateway |
| `BUILT_IN_FORGE_API_KEY` | No | Bearer key for the Forge LLM gateway |
| `CPQ_ENABLE_LLM` | No | Set to `true` to enable live LLM calls (requires the two Forge vars above) |

> Without `DATABASE_URL` the app runs in a fully synthetic, database-free mode. Auth endpoints will report "missing session cookie" in the server log — this is expected and harmless for the demo.

### Start the development server

```bash
pnpm dev
```

The server starts with hot-module reload via `tsx watch`. If `PORT` is already occupied the server auto-selects the next available port and logs the chosen address:

```
Server running on http://localhost:3001/
```

Open that URL in your browser to access the CPQ Control Tower dashboard.

### Build and start production output locally

```bash
pnpm build
pnpm start
```

### Database workflow

Database schema changes should be reviewed before application. The repository’s configured command is:

```bash
pnpm db:push
```

For production-like migration work, use an approved isolated database and follow the migration, backup, rollback, and restore runbooks in `docs/`. The current PoC does not claim production migration or restore evidence.

## Validation commands

The repository includes local checks for types, formatting, tests, end-to-end configuration, concurrency wrappers, load/readiness, database gates, and soak wrappers.

```bash
pnpm test
pnpm run check
pnpm run lint
pnpm run build
pnpm run test:load
pnpm run test:e2e
pnpm run test:concurrency
pnpm run test:phase4:db
pnpm run test:phase4:soak
```

The latest validated local enterprise-upgrade release recorded **108 passing Vitest tests across 19 files**, successful TypeScript validation, scoped lint, production build, desktop and 390px mobile visual review, and a 400-request health/readiness smoke run with 0% errors and approximately 30ms p95. These are local synthetic validation results, not production-scale evidence. See [`docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md`](./docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md).

## Synthetic-only boundary

This repository must remain synthetic-only unless a separate, explicitly approved production-adapter project is created. Do not add Pentair production data, customer data, confidential price books, production credentials, internal system exports, or real order records.

All visible values should be interpreted as one of the following:

- **Synthetic:** generated records or deterministic test fixtures.

- **Modelled:** calculated scenarios, forecasts, pilot outputs, or business-case estimates.

- **Diagnostic:** analytical interpretation that does not establish causality.

- **Non-causal:** an observed or simulated comparison that must not be represented as a proven intervention effect.

- **Deferred:** a production capability intentionally represented as a contract or fail-closed boundary but not activated.

> The project does not assert actual Pentair production behavior, performance, savings, customer outcomes, or system architecture.

## Production boundary

The current release is **DEMO-READY / NO-GO / NOT PRODUCTION CERTIFIED**. The following items remain blocked, externally gated, or require an explicit security/infrastructure decision:

| Area | Required before production consideration |
| --- | --- |
| Security | Dependency remediation or security-owner risk acceptance, formal threat model, penetration test, and deployment approval |
| Identity | Enterprise SSO, role-session evidence, and segregation-of-duties enforcement |
| Data | Approved production adapter, classification, network identity, ingestion worker, quarantine/DLQ, replay, and lineage evidence |
| Database | Isolated migration rehearsal, query-plan evidence, concurrency testing, backup/restore drill, and rollback approval |
| Reliability | Approved queue/worker ownership, failover tests, replay procedures, and sustained workload evidence |
| Observability | Centralized logs, distributed traces, dashboards, alerts, SLOs, and error-budget ownership |
| Testing | Authenticated Admin/Auditor E2E, disposable database validation, hosted Gitleaks/Trivy, and retained soak reports |
| AI | Approved model/retrieval evaluation set, privacy review, human review, cost controls, and escalation policy |

## Repository hygiene

The repository is configured to exclude dependency directories, build output, local environment files, IDE state, logs, coverage, caches, temporary folders, local databases, generated Manus artifacts, and external validation artifacts where appropriate. Before committing, inspect the staged file list and confirm that no secret, credential, token, or environment file is included.

```bash
git status --short
git diff --cached --name-only
git ls-files | grep -E '(^|/)(\.env|node_modules|\.manus-logs|dist|coverage|\.cache|tmp)' || true
```

## Roadmap

The current project has established the synthetic engineering foundation. The next production-grade increments are intentionally separated from the PoC and should be executed only with approved infrastructure and security ownership:

1. Activate a separately governed production adapter with data classification, network controls, identity, rollback, and change management.

1. Replace in-memory or synthetic workflow state with a durable immutable event store, replay model, retention policy, and audit export.

1. Add enterprise SSO, segregation of duties, role-session evidence, and approval delegation controls.

1. Operate ingestion workers, queues, leases, quarantine/DLQ, idempotency, retry, replay, and back-pressure controls.

1. Establish centralized tracing, SLOs, alert ownership, dashboards, and incident runbooks.

1. Complete dependency remediation or documented time-bounded risk acceptance, hosted Gitleaks/Trivy execution, authenticated E2E, isolated database validation, backup/restore rehearsal, and sustained soak testing.

1. Evaluate any production AI or retrieval system with an approved evaluation set, human review, privacy controls, cost limits, and safe escalation.

## Documentation map

| Document | Purpose |
| --- | --- |
| [`docs/PRODUCTION_READINESS_GATE.md`](./docs/PRODUCTION_READINESS_GATE.md) | Canonical production status and gate decision |
| [`docs/PHASE_19_WORKBENCH_REPORT.md`](./docs/PHASE_19_WORKBENCH_REPORT.md) | Quote Control Workbench implementation report |
| [`docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md`](./docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md) | Enterprise Cockpit and remaining-upgrade report |
| [`docs/PHASE_17_CPQ_JOURNEY_IMPLEMENTATION_REPORT.md`](./docs/PHASE_17_CPQ_JOURNEY_IMPLEMENTATION_REPORT.md) | Configure → Quote → Approval → simulated Order journey |
| [`docs/DEPENDENCY_SECURITY_INVENTORY.md`](./docs/DEPENDENCY_SECURITY_INVENTORY.md) | Dependency findings, severity, remediation, and risk disposition |
| [`docs/PHASE_4_EXTERNAL_VALIDATION_RUNBOOK.md`](./docs/PHASE_4_EXTERNAL_VALIDATION_RUNBOOK.md) | Environment-enabled validation prerequisites |

## License

This project is licensed under the MIT License as declared in [`package.json`](./package.json).

## Maintainer note

This repository is suitable for a controlled local demonstration, architecture review, internship or portfolio discussion, and further engineering work under synthetic data. It should not be presented as a certified production CPQ platform or as evidence of actual Pentair internal systems or performance.
