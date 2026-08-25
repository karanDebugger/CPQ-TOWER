# CPQ Control Rules

Rules are represented as reusable definitions and evaluated against each quote. A finding contains rule ID, severity, action, evidence, and recommended action.

| ID | Rule | Condition | Severity | Action | PoC threshold |
|---|---|---|---|---|---|
| CFG-001 | Configuration compatibility | `compatibilityStatus = Incompatible` | Critical | Block | Synthetic option catalog |
| CFG-002 | Required attributes | `requiredAttributeStatus = Missing` | Warning | Flag | Mandatory-field contract |
| PRC-001 | Price version freshness | `priceVersion < currentPriceVersion` | Warning | Flag | Synthetic current version 2026.03 |
| PRC-002 | Discount threshold | `discountPercentage > threshold` | Warning | Require Approval | Configurable default 12% |
| DOC-001 | Document completeness | `documentComplete = false` | Warning | Flag | Required quote document set |
| APR-001 | Approval aging | `approvalAgeHours > threshold` | Critical | Escalate | Configurable default 24 hours |

These are demonstration rules. Thresholds are not presented as Pentair policy. A future implementation must source thresholds from approved process owners and version them with change control.
