# Phase 9 Implementation Plan

Phase 9 continues from the frozen Phase 8 checkpoint. It does not change product direction, data boundary, KPI semantics, adapter architecture, or the production decision. The plan prioritizes visible value in the running synthetic demo while explicitly deferring anything that requires unavailable production-like infrastructure.

| Capability | Disposition | Phase 9 local scope |
|---|---|---|
| Executive dashboard | Implement | Make KPI cards actionable; preserve synthetic scope and readiness labels; retain meaningful root-cause and exception shortcuts. |
| Quote Explorer | Implement | Add deterministic server-backed sort controls for Created, Risk, and Price; retain filter-driven pagination reset, detail drawer, keyboard rows, and empty state. |
| Exception Center | Implement | Add explicit filtered-empty state while retaining severity, age, owner, status, controls, and detail navigation. |
| Root Cause / Pareto | Implement | Existing diagnostic charts now expose clickable category rows that hand off the category into the existing Explorer exception-type filter contract. Charts remain diagnostic, not causal. |
| Decision Support | Implement | Added an explicit diagnostic/modelled/non-causal limitation statement to the existing evidence-backed brief and recommendation view. |
| Controls / Auditability | Implement | Added a visible governance-trace context linking the UI to catalog-driven rules, versioned evidence, permission-aware audit contracts, and append-only semantics. Existing protected procedures remain unchanged. |
| AI Assistant | Implement | Added a visible offline deterministic-fallback boundary in the assistant intro while retaining grounded synthetic context, permission-aware secure path, telemetry, and refusal semantics. |
| Demo / UX quality | Implement | Add visible action affordances, keyboard focus behavior, explicit empty states, and lightweight interaction feedback without redesigning the shell. |
| Testing | Implement | Add deterministic contracts for metric drill-down, sort toggling, exception empty state, and retain Phase 8 regression coverage. |
| Production validation | EXTERNAL / BLOCKED / RED | Do not fabricate authenticated E2E, isolated DB, hosted scanner, security-owner, soak, backup/restore, identity, observability, or formal-review evidence. |

The implementation is intentionally additive. It uses the existing tRPC `quotePage` contract, existing shadcn-style components and CSS tokens, and shared behavior contracts that can be tested deterministically without browser credentials or production data.
