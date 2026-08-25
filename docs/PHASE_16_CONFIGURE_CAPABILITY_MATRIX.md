# Phase 16 — Configure Capability Matrix

| Capability | Status | Evidence | Boundary / limitation |
|---|---|---|---|
| Dedicated Configure workspace | GREEN / LOCALLY VALIDATED | New synthetic product configuration card embedded in Configure with workflow steps | Local PoC only |
| Product/configuration context | GREEN / LOCALLY VALIDATED | Product family, configuration ID, synthetic customer/context, and draft/handoff state | No real customer or product-master connection |
| Synthetic configuration options | GREEN / LOCALLY VALIDATED | Pump model, capacity, material, motor, efficiency, accessories, service, warranty | Deterministic modelled options, not Pentair rules |
| Required-field validation | GREEN / LOCALLY VALIDATED | Completeness percentage and blocking missing-field messages | No production schema validation |
| Incompatibility/dependency validation | GREEN / LOCALLY VALIDATED | Cast iron + IE5, remote monitoring + telemetry, capacity/motor rules | Synthetic deterministic rules only |
| Configuration summary | GREEN / LOCALLY VALIDATED | Live downstream summary and Pricing eligible/Pricing blocked state | No real pricing payload |
| Configure → pricing handoff | GREEN / LOCALLY VALIDATED | Protected deterministic `configurationHandoff` procedure with `HANDOFF-*`, `SYN-Q-*`, modelled price, and downstream state | No external CPQ/order handoff |
| Change/reset invalidation | GREEN / LOCALLY VALIDATED | Material edits clear prior handoff state; Restore defaults records reset event | Local in-memory state |
| Governance/audit trace | YELLOW / LOCALLY VALIDATED | Synthetic actor, role, field, previous/new value, timestamp, and synthetic-only label | Not production identity validation or durable audit storage |
| Advisory AI boundary | GREEN / LOCALLY VALIDATED | Deterministic advisory text explicitly states no mutation | No autonomous configuration mutation |
| Accessibility/responsive behavior | GREEN / LOCALLY VALIDATED | Native labels/selects/checkboxes, disabled invalid handoff, focus-compatible buttons, responsive CSS, visual verification | External device/browser matrix remains unexecuted |
| Production readiness | RED / NO-GO | Existing gate and dependency inventory preserved | 48 dependency findings; external E2E, isolated DB, hosted scans, soak, identity, observability, and formal review remain unresolved |

The matrix is scoped to the attached Configure execution brief. It does not replace the master production capability checklist.
