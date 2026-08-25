# Phase D — Whole-website Pentair-style frontend transformation

## Executive summary

Phase D transforms the current CPQ Control Tower frontend as one cohesive synthetic industrial enterprise application. It does not redesign or replace the backend, routes, APIs, data semantics, analytics, governance, AI grounding, authorization, Configure workflow, or Quote → Approval → simulated Order behavior. The public-reference basis remains Pentair-inspired rather than official Pentair branding: deep industrial navy, very-light canvas, restrained green/teal accents, compact enterprise typography, thin borders, subtle shadows, clean tables/forms/cards, and minimal decoration [1] [2].

## Shared design system

The frontend now has a single visual contract expressed through shared CSS tokens and component-level overrides. The contract standardizes navy shell structure, white/light-gray surfaces, green valid/active states, amber warning states, red critical states, restrained radius, thin borders, shared shadows, input/select appearance, table surfaces, status badges, focus rings, responsive content margins, and reduced-motion behavior. Shared page headers, cards, filters, tables, charts, methodology actions, synthetic labels, and DEMO-READY / NO-GO affordances now read as parts of the same product rather than independent screens.

The existing grouped navigation remains the route source of truth: Overview, CPQ Operations, Intelligence, Scenarios, and Platform. No route ID or access rule changed. The sidebar preserves CPQ Control Tower identity and Commercial Pumping | Risk Intelligence context, while the topbar remains consistent across modules with breadcrumb/context, page title, synthetic environment status, readiness status, and methodology action.

## Route coverage

| Route/module | Phase D treatment | Functional behavior |
|---|---|---|
| Executive Dashboard | Industrial KPI hierarchy, hero, cards, chart/table surfaces, explicit active-scope and synthetic labels | Preserved |
| Quote Explorer | Dense operational table, filters, sort/pagination, status/risk language, detail flow | Preserved |
| Exception Center | Severity/owner/age/status/action cards and responsive queue layout | Preserved; mobile cards corrected to stack |
| Configure | Priority three-area workflow with rail, form, validation, deterministic pricing, live summary, revision/audit trace, and downstream journey | Preserved |
| Decision Support | Executive brief, priority cards, recommendations, control-effectiveness surfaces, non-causal boundary | Preserved |
| Root Cause & Pareto | Contribution cards, diagnostic/non-causal treatment, analytical containers | Preserved |
| Control Rules | Catalog-driven rule cards, status/severity, performance bars, governance trace | Preserved |
| AI Assistant | Grounded fallback, evidence citations, synthetic/modelled and non-mutating boundary | Preserved |
| Simulated Pilot | Scenario banner, before/after KPI cards, assumptions, modeled-result treatment | Preserved; mobile metric grid corrected to stack |
| Business Case | Assumption form, modeled value summary, line items, disclaimer | Preserved |
| Data & Methodology | Quality score, scope, provenance, limitations, synthetic boundary | Preserved |

## Configure priority

Configure is intentionally the strongest workflow surface. It communicates `CONFIGURE → VALIDATE → REVIEW → SEND TO PRICING` and `CONFIGURE → PRICE → QUOTE` through the existing eyebrow/header treatment, workflow rail, explicit validation badge, product metadata, form hierarchy, accessory controls, live status/pricing/next-action summary, deterministic price breakdown, version/audit trace, permission-aware actions, and downstream quote/approval/order journey. Pricing remains synthetic and modelled; no real price book, customer, approval identity, or order system is implied.

## Responsive and quality review

The route-by-route visual review covered Dashboard, Quote Explorer, Exception Center, Configure, Decision Support, Root Cause/Pareto, Controls, AI Assistant, Simulated Pilot, Business Case, and Data & Methodology at desktop and mobile sizes. Confirmed mobile issues were corrected without changing behavior: the Exception Center card grid now uses a narrow-screen stack, and Simulated Pilot metric cards now stack on mobile to prevent horizontal clipping. Tables retain intentional horizontal scrolling where information density requires it. Configure's workflow rail collapses into a readable horizontal step strip.

The final local validation passed with **93 Vitest tests across 15 files**, TypeScript, scoped lint, production build, desktop and mobile visual verification, and 400 health/readiness requests at **0% errors and 20.48ms p95**. The build's existing chunk-size advisory remains informational and does not block local validation.

## Explicit non-goals and boundary

No Pentair logo, proprietary asset, copyrighted imagery, real Pentair data, production system connection, internal Pentair process claim, or official Pentair identity was added. The product remains CPQ Control Tower using synthetic/modelled data and deterministic intelligence. Authenticated E2E with approved session files, disposable-database validation, dependency remediation/security-owner risk acceptance, hosted Gitleaks/Trivy, and sustained benchmark/soak execution remain `BLOCKED / EXTERNAL / RED`. The project remains `DEMO-READY / NO-GO / NOT PRODUCTION CERTIFIED`.

## References

[1]: https://www.pentair.com/ "Pentair | Move, Improve and Enjoy Water"
[2]: https://www.pentair.com/en-us/business-industry.html "Pentair Business and Industry"
