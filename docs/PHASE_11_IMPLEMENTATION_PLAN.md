# Phase 11 Configure-Centric Implementation Plan

Phase 11 makes Configure a first-class workspace without replacing the validated Dashboard, Explorer, Exception Center, Root Cause, Decision Support, Controls, AI, security, data, or governance implementation.

| Scope | Phase 11 decision |
|---|---|
| Configure entry point | Add a discoverable Configure navigation area. It is visible read-only to viewers and exposes mutation only when the existing admin/manage-controls boundary is present. |
| Supported configuration | Extend the canonical six-rule control catalog. Numeric thresholds are supported only where the existing model already has them: discount threshold `PRC-002` and approval-aging threshold `APR-001`. Data-condition rules remain non-numeric. |
| Validation | Reject unknown controls, negative/non-finite/out-of-range thresholds, unsupported thresholds, and invalid approval-aging values. |
| Preview | Use deterministic synthetic quote counts to show affected quotes and additional approvals before a change. This is preview evidence, not a production forecast. |
| Governance | Create a new draft version with incremented version number, previous/current context, actor context, lifecycle, and append-only audit metadata. Database persistence uses the existing control-version and audit tables when a database is available; local demo mode fails closed to an explicit non-persistent result. |
| Behavior flow | Configure → preview → governed draft mutation → existing control catalog/version seams. A full production activation path remains protected by the existing `approve:changes` capability and is not fabricated. |
| AI | No new AI dependency is added. Existing grounded deterministic fallback remains the source of truth; future configuration explanation can use the same authorized retrieval seam. |
| External gates | Enterprise identity, production connectors, hosted scanners, security-owner disposition, production infrastructure, backup/restore, sustained soak, and formal security review remain BLOCKED/EXTERNAL/RED/DEFERRED. |

This plan deliberately avoids inventing margin fields not present in the canonical synthetic quote model. It also avoids treating the synthetic dataset as a configuration engine: the dataset is used only to calculate deterministic preview impact.

## Explicitly unsupported in this increment

**Deactivation and revert are not exposed by the Phase 11 UI or router.** The implementation supports draft creation, testing submission, and approval-gated activation only. Revert/deactivation requires a production-approved retention and effective-date policy, conflict handling for concurrent versions, and a dedicated authorization decision; those capabilities remain DEFERRED rather than being simulated locally.
