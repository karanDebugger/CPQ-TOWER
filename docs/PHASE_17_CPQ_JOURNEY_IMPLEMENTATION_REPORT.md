# Phase 17 — Synthetic Configure → Quote → Approval → Order

## Implementation summary

The frozen Configure baseline now acts as the functional starting point for a coherent synthetic CPQ journey. A valid product configuration can be priced deterministically, create a synthetic quote, enter approval, be approved or rejected under the existing permission model, and—when approved—be handed off to a simulated order state. The flow remains local and synthetic; it does not connect to Pentair systems or real customer data.

## Exact journey

| Stage | Implemented behavior | Synthetic trace |
|---|---|---|
| Configure | Select pump/model, capacity, material, motor, efficiency, accessories, service option, and warranty; invalid combinations are explained and blocked. | `CONFIGURED` |
| Pricing | Configuration changes alter the deterministic modelled price. | `PRICED` with `HANDOFF-*` |
| Quote | A valid pricing handoff creates a stable synthetic quote ID and draft quote journey. | `QUOTE_CREATED` with `SYN-Q-*` |
| Approval | Admin can request approval, approve, or reject a pending synthetic quote. | `APPROVAL_REQUESTED`, `APPROVED`, or `REJECTED` |
| Order | Only an approved quote can be sent to the simulated order flow. | `ORDER_HANDOFF` with `SYN-ORD-*` |

The Configure view displays quote ID, quoted price, approval decision, order state, action buttons, actor/role, event detail, and the synthetic-only boundary. Rejected quotes cannot be handed off to order. Analyst/read-only roles cannot approve, reject, or hand off orders because those transitions require the existing authorization model.

## Validation

| Check | Result |
|---|---|
| Full Vitest suite | PASS — 87 tests across 14 files |
| TypeScript | PASS via `pnpm run check` |
| Scoped lint | PASS |
| Production build | PASS; existing chunk-size warning remains informational |
| Local health/readiness load | PASS — 400 requests, 0% errors, p50 8.27ms, p95 23.82ms |
| Visual verification | PASS — Configure workspace remains legible with existing governance controls preserved |

## Limitations

The quote journey is an in-memory synthetic state machine. It does not persist quote/order entities to a production database, integrate with a real pricing engine, perform real identity validation, send real approvals, or create an actual order. Existing dashboard and Explorer views continue to describe the seeded synthetic quote population; they are not silently reinterpreted as the newly created local journey records. Durable cross-screen persistence and adapter-backed integration remain future work.

The six historical external prerequisites remain BLOCKED / EXTERNAL / RED, and dependency posture remains RED with 48 findings including 6 high and 1 critical. Production remains **DEMO-READY / NO-GO / NOT PRODUCTION CERTIFIED**.
