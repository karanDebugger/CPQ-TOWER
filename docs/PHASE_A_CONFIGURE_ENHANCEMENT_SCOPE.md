# Phase A — Configure Final Enhancement Scope

## Decision

The attached brief is treated as an execution brief against the stable checkpoint `375148af`, not as permission to rebuild the application or claim production capability. The existing Configure workspace already implements deterministic synthetic options, required-field and dependency validation, compatibility warnings/errors, completeness, deterministic pricing handoff, stale-handoff invalidation, governed configuration actions, audit metadata, version history, advisory AI non-mutation, and the connected Quote → Approval → simulated Order journey.

## Supported locally in this phase

The phase will strengthen the existing experience with explicit validation-state semantics, a visible deterministic pricing breakdown, clearer priced-versus-non-priced option treatment, configuration-version/change trace presentation, explicit downstream readiness, and clearer end-to-end journey status. The implementation will reuse the existing phase16 Configure contracts, phase17 journey transitions, existing authorization model, and existing governance/audit helpers.

The supported state vocabulary will be presented as `VALID`, `WARNING`, `INVALID`, and `INCOMPLETE`, while preserving the current underlying validation behavior. Invalid and incomplete configurations will remain blocked from pricing and downstream journey actions. Warnings will remain reviewable but non-blocking where the existing model permits. Pricing will remain a deterministic synthetic calculation derived from capacity, material, motor, and accessory inputs; fields without a modelled price effect will be labelled as non-priced rather than assigned invented values.

## Intentional deferrals

No real Pentair product rules, customer data, ERP/CRM/CPQ integration, real price book, real order creation, external identity model, causal AI, or production certification will be added. The existing synthetic roles and admin authorization remain the source of truth. The phase will not create a second scenario engine, second permission system, or destructive persistence path. Historical external gates—authenticated E2E, disposable database, dependency remediation or risk acceptance, hosted Gitleaks/Trivy, and sustained benchmark/soak execution—remain `BLOCKED / EXTERNAL / RED`.

## Acceptance evidence

The phase is complete only when focused tests cover all supported validation states and deterministic pricing changes, Configure-to-Quote continuity, approval/order state visibility, version/change trace, authorization and advisory-AI non-mutation boundaries, and the full local suite remains green with visual verification of Configure on desktop and mobile.
