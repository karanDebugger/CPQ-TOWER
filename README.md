# CPQ Control Tower

> **Synthetic enterprise CPQ control plane for quote-to-cash risk, value leakage, pricing governance, and operational traceability.**

[![Status: Demo-ready](https://img.shields.io/badge/status-demo--ready-0f766e)](#project-status)[![Production: No-go](https://img.shields.io/badge/production-NO--GO-b91c1c)](#production-boundary)[![Data: Synthetic only](https://img.shields.io/badge/data-synthetic%20only-2563eb)](#synthetic-only-boundary)[![License: MIT](https://img.shields.io/badge/license-MIT-111827)](./package.json)

CPQ Control Tower is a research-led, production-oriented proof of concept for making quote-to-cash leakage, control exceptions, pricing risk, approval friction, and quote traceability visible in one operating surface. It combines executive analytics, quote exploration, exception management, configuration, deterministic decision support, governed controls, AI grounding boundaries, and an enterprise upgrade cockpit.

The project is intentionally designed as an **engineering foundation**, not as a claim about any real company's internal systems. All business records, KPI values, pricing values, control outcomes, forecasts, scenarios, and AI outputs are synthetic or modelled.

---

## Quick start — one command

**Prerequisites:** [Node.js 22+](https://nodejs.org) and [pnpm](https://pnpm.io/installation) (`npm install -g pnpm`)

```bash
pnpm setup
```

That's it. Open **http://localhost:3000** in your browser.

The command auto-creates `.env` with safe defaults, installs all dependencies, and starts the dev server with hot-reload. If port 3000 is busy it auto-picks the next free port and prints the URL.

---

## VS Code — zero config needed

Open the project folder in VS Code. Then use any of these to run it:

| Method | Steps |
| --- | --- |
| **Terminal** | Open a terminal, type `pnpm setup`, press Enter |
| **Keyboard** | `Ctrl+Shift+B` — triggers the default build task |
| **Run panel** | `F5` — select `Start CPQ Control Tower` |
| **Command Palette** | `Ctrl+Shift+P` → `Tasks: Run Task` → `Start CPQ Control Tower` |

VS Code will also prompt you to install **recommended extensions** (Prettier, Tailwind IntelliSense, GitLens, ErrorLens, and more) and auto-format your code on save.

---

## Recent changes

| Date | Change |
| --- | --- |
| 2026-09-02 | **One-command setup** — `pnpm setup` handles `.env` creation, dependency install, and dev server start in one step. Full VS Code integration added under `.vscode/` (tasks, launch config, extensions, workspace settings). |
| 2026-09-02 | **Fix: AI assistant "Please login (10001)" error** — AI Assistant now calls the public `cpq.assistant` endpoint and works without a login session in demo/PoC mode. |

---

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
| `client/src/pages/Home.tsx` | Main application shell and all product views |
| `client/src/components/` | Reusable dashboard, layout, and UI components |
| `server/routers.ts` | Typed tRPC procedures and authorization boundaries |
| `shared/` | Domain contracts shared between server and client |
| `drizzle/` | Database schema and migration configuration |
| `scripts/setup.js` | One-command setup script (env + install + dev server) |
| `.vscode/` | VS Code tasks, launch config, extensions, and workspace settings |
| `docs/` | Readiness gates, capability matrices, phase reports, and runbooks |

## Technology stack

React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, Express 4, tRPC 11, Drizzle ORM, MySQL/TiDB-compatible database tooling, Vitest, Playwright, Recharts, Radix UI, and pnpm. Dependency versions are pinned in [`package.json`](./package.json) and [`pnpm-lock.yaml`](./pnpm-lock.yaml).

## Local setup

### One command

```bash
pnpm setup
```

Handles everything: `.env` creation, `pnpm install`, and `pnpm dev`. See [Quick start](#quick-start--one-command) at the top.

### Environment variables

The `.env` is auto-created by `pnpm setup`. Edit it any time and restart the server to pick up changes.

| Variable | Required | Purpose |
| --- | --- | --- |
| `JWT_SECRET` | **Yes** | Signs and verifies session cookies |
| `PORT` | No — default `3000` | HTTP port; auto-increments if busy |
| `DATABASE_URL` | No | MySQL/TiDB connection string — omit for fully synthetic demo mode |
| `OAUTH_SERVER_URL` | No | OAuth provider base URL |
| `VITE_APP_ID` | No | App ID for OAuth client matching |
| `OWNER_OPEN_ID` | No | Seed open ID for the owner user |
| `BUILT_IN_FORGE_API_URL` | No | Forge LLM gateway base URL |
| `BUILT_IN_FORGE_API_KEY` | No | Forge LLM gateway bearer key |
| `CPQ_ENABLE_LLM` | No | Set `true` to enable live LLM calls (requires the two Forge vars) |

> Without `DATABASE_URL` the app runs in fully synthetic, database-free mode. The `[Auth] Missing session cookie` log line is expected and harmless — the demo does not require login.

### Build for production

```bash
pnpm build
pnpm start
```

### Database workflow

```bash
pnpm db:push
```

For production-like migration work, use an approved isolated database and follow the runbooks in `docs/`.

## Validation commands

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

The latest validated release recorded **108 passing Vitest tests across 19 files**, successful TypeScript validation, scoped lint, production build, and a 400-request smoke run with 0% errors and ~30ms p95. These are local synthetic results, not production-scale evidence. See [`docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md`](./docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md).

## Synthetic-only boundary

This repository must remain synthetic-only unless a separate, explicitly approved production-adapter project is created. Do not add Pentair production data, customer data, confidential price books, production credentials, internal system exports, or real order records.

All visible values are one of: **Synthetic** (generated fixtures), **Modelled** (calculated scenarios), **Diagnostic** (analytical interpretation), **Non-causal** (observed comparison), or **Deferred** (contract not yet activated).

> The project does not assert actual Pentair production behavior, performance, savings, customer outcomes, or system architecture.

## Production boundary

**DEMO-READY / NO-GO / NOT PRODUCTION CERTIFIED.**

| Area | Required before production consideration |
| --- | --- |
| Security | Dependency remediation, formal threat model, penetration test, and deployment approval |
| Identity | Enterprise SSO, role-session evidence, and segregation-of-duties enforcement |
| Data | Approved production adapter, classification, network identity, ingestion worker, quarantine/DLQ, replay, and lineage evidence |
| Database | Isolated migration rehearsal, query-plan evidence, concurrency testing, backup/restore drill, and rollback approval |
| Reliability | Approved queue/worker ownership, failover tests, replay procedures, and sustained workload evidence |
| Observability | Centralized logs, distributed traces, dashboards, alerts, SLOs, and error-budget ownership |
| Testing | Authenticated Admin/Auditor E2E, disposable database validation, hosted Gitleaks/Trivy, and retained soak reports |
| AI | Approved model/retrieval evaluation set, privacy review, human review, cost controls, and escalation policy |

## Repository hygiene

```bash
git status --short
git diff --cached --name-only
```

Confirm no `.env`, `node_modules`, `dist`, or credential file is staged before committing.

## Roadmap

1. Activate a separately governed production adapter with data classification, network controls, identity, rollback, and change management.
1. Replace in-memory workflow state with a durable immutable event store, replay model, retention policy, and audit export.
1. Add enterprise SSO, segregation of duties, role-session evidence, and approval delegation controls.
1. Operate ingestion workers, queues, leases, quarantine/DLQ, idempotency, retry, replay, and back-pressure controls.
1. Establish centralized tracing, SLOs, alert ownership, dashboards, and incident runbooks.
1. Complete dependency remediation, hosted Gitleaks/Trivy, authenticated E2E, isolated database validation, backup/restore rehearsal, and sustained soak testing.
1. Evaluate any production AI system with an approved evaluation set, human review, privacy controls, cost limits, and escalation policy.

## Documentation map

| Document | Purpose |
| --- | --- |
| [`docs/PRODUCTION_READINESS_GATE.md`](./docs/PRODUCTION_READINESS_GATE.md) | Canonical production status and gate decision |
| [`docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md`](./docs/PHASE_20_ENTERPRISE_UPGRADE_REPORT.md) | Enterprise Cockpit and remaining-upgrade report |
| [`docs/PHASE_19_WORKBENCH_REPORT.md`](./docs/PHASE_19_WORKBENCH_REPORT.md) | Quote Control Workbench implementation report |
| [`docs/PHASE_17_CPQ_JOURNEY_IMPLEMENTATION_REPORT.md`](./docs/PHASE_17_CPQ_JOURNEY_IMPLEMENTATION_REPORT.md) | Configure → Quote → Approval → simulated Order journey |
| [`docs/DEPENDENCY_SECURITY_INVENTORY.md`](./docs/DEPENDENCY_SECURITY_INVENTORY.md) | Dependency findings, severity, remediation, and risk disposition |
| [`docs/PHASE_4_EXTERNAL_VALIDATION_RUNBOOK.md`](./docs/PHASE_4_EXTERNAL_VALIDATION_RUNBOOK.md) | Environment-enabled validation prerequisites |

## License

MIT — see [`package.json`](./package.json).

## Maintainer note

This repository is suitable for a controlled local demonstration, architecture review, internship or portfolio discussion, and further engineering work under synthetic data. It should not be presented as a certified production CPQ platform or as evidence of actual Pentair internal systems or performance.
