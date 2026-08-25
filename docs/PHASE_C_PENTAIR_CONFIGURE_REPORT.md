# Phase C — Pentair-style visual design and Configure experience

## Executive summary

Phase C extends the Phase B public-reference transformation without rebuilding the project or changing business logic. The existing CPQ Control Tower now presents Configure as a distinct enterprise workspace for synthetic commercial-pumping configuration, while the rest of the application retains the same routes, analytical behavior, governance contracts, AI grounding, RBAC, synthetic adapter boundary, and Quote → Approval → simulated Order flow.

The design remains inspired by official public Pentair visual language: clean light surfaces, dark blue/navy structure, restrained green status accents, thin borders, practical spacing, strong hierarchy, and product/solution context [1] [2]. The implementation does not claim official Pentair ownership and uses no Pentair logo, copyrighted imagery, internal screen, real data, or production process assumption.

## Configure changes

The Configure card now communicates a three-area workspace. A left workflow rail presents Product, Technical specifications, Required inputs, Optional inputs, Compatibility, Pricing, Validation, and Revision history. The center retains the existing synthetic form, accessories, validation evidence, deterministic pricing preview, governance trace, and handoff controls. The right-side operational panel now includes a live summary for status, pricing availability, and next action. On small screens, the rail becomes a horizontal step strip and the summary stacks without forcing a desktop layout.

The existing validation taxonomy remains authoritative: `VALID`, `WARNING`, `INVALID`, and `INCOMPLETE`. Pricing remains synthetic and deterministic; the UI continues to distinguish priced inputs from non-priced inputs and does not fabricate Pentair pricing. AI remains advisory and non-mutating. Version history, local audit events, authorization, and Configure → Quote → Approval → simulated Order behavior are unchanged.

## Cross-screen and responsive refinement

The Phase B shell grouping remains intact: Overview, CPQ Operations, Intelligence, Scenarios, and Platform. Dashboard, Quote Explorer, Exception Center, Root Cause/Pareto, Decision Support, Controls, and AI Assistant share the same blue/green/neutral surface language. A mobile review identified and corrected a genuine Exception Center issue: the desktop three-column card grid clipped cards at 390×844. The grid now uses two columns at tablet width and one column on narrow mobile. No data or queue logic changed.

## Validation evidence

The full local suite passed with **93 Vitest tests across 15 files**, TypeScript, scoped lint, and production build. The local health/readiness harness passed **400 requests with 0% errors and 30.12ms p95**. Desktop visual checks covered Dashboard, Quote Explorer, Exception Center, Root Cause/Pareto, Decision Support, Controls, Configure, and AI Assistant. Mobile checks covered Dashboard, Quote Explorer, Exception Center, Configure, and AI Assistant; the corrected Exception Center stack and Configure workflow rail were rechecked.

## Intentional deferrals and production boundary

This phase is a visual/UX enhancement, not a backend rewrite, real CPQ integration, production price-book implementation, or certification exercise. No Pentair production system, customer data, approval identity, ERP/CRM/order system, or official design asset was connected. The five historical production prerequisites remain `BLOCKED / EXTERNAL / RED`: authenticated E2E with approved session state, disposable database validation, dependency remediation or security-owner risk acceptance, hosted Gitleaks/Trivy, and sustained benchmark/soak evidence. Production remains `DEMO-READY / NO-GO / NOT PRODUCTION CERTIFIED`.

## References

[1]: https://www.pentair.com/ "Pentair | Move, Improve and Enjoy Water"
[2]: https://www.pentair.com/en-us/business-industry.html "Business and Industry | Pentair"
