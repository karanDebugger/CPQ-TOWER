# Phase 14 Quote-Level Evidence Capability Matrix

| Domain | Status | Evidence | Remaining boundary |
|---|---|---|---|
| Quote-level explainability | GREEN locally | Protected `controlEvidence` is queried for the selected quote and rendered in the Quote Detail Drawer. | Evidence is synthetic in-memory output, not durable production audit evidence. |
| Version and source transparency | GREEN locally | Each evidence item shows `synthetic-control-catalog-v1` and `synthetic-generator-v1`. | Version identifiers are PoC catalog/data versions, not Pentair production versions. |
| Threshold and observation transparency | GREEN locally | Numeric threshold and observed value are shown for discount and approval-aging controls; data-condition rules explicitly show that no numeric observation applies. | No external production rule catalogue or live source lineage is connected. |
| Decision transparency | GREEN locally | Every configured control is labeled `TRIGGERED` or `NOT_TRIGGERED`, with deterministic rationale text. | This is not an independently audited production decision record. |
| Permission and failure boundary | GREEN locally | Evidence retrieval uses the protected procedure; missing authorization or retrieval failure is shown as unavailable rather than replaced with fabricated content. | Enterprise identity and hosted failure-mode validation remain EXTERNAL. |
| Synthetic/modelled labeling | GREEN | The drawer labels evidence `SYNTHETIC / MODELLED` and states that it is a deterministic evaluation for the synthetic quote. | No production performance, savings, certification, or Pentair connectivity claim. |
| Regression coverage | GREEN locally | Engine tests verify version, source-data version, explicit decision, threshold typing, and observed-value typing; full suite passes. | Authenticated E2E remains BLOCKED / EXTERNAL. |
| Reliability | GREEN local baseline | 400 health/readiness requests pass with 0% errors and 43ms p95 in this increment. | Sustained production-like soak remains BLOCKED / EXTERNAL. |
| Security / dependencies | RED historical | No security gate was suppressed. | 48 dependency findings, including 6 high and 1 critical, remain unresolved. |
| Production decision | NO-GO | Local synthetic capability is validated only. | Six historical external prerequisites remain BLOCKED / EXTERNAL / RED. |
