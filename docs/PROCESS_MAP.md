# Illustrative Synthetic CPQ Process Map

> **Illustrative Synthetic CPQ Process Map — not an actual internal Pentair process map.**

| Stage | Owner in PoC | Input | Output | Data/system involved | Waiting/rework risk | Leakage opportunity |
|---|---|---|---|---|---|---|
| Customer request | Sales / channel | Customer need and application | Request record | Quote intake | Incomplete request | Clarification loops |
| Requirement capture | Solution desk | Request record | Complete request | Synthetic quote record | Missing mandatory attributes | Rework and delay |
| Configuration | CPQ / engineering | Product and options | Configuration | Product/options rules | Incompatible options | Blocked quote |
| Pricing | Commercial operations | Valid configuration | Price and discount | Price book / quote | Outdated version or excessive discount | Margin confidence |
| Approval / exception | Approver | Exception record | Decision | Approval queue | Aging and escalation | Cycle-time constraint |
| Quote release | Quote operations | Approved quote | Customer-ready quote | Document template | Missing documentation | Customer trust |
| Order handoff | Sales operations | Released quote | Order-ready handoff | Order status | Handoff changes | Quote-to-order leakage |
| Order | Fulfillment / channel | Order-ready handoff | Order | Synthetic order fields | Promise variance | Service experience |

The control tower keeps the event facts, validation flags, rules, risk evidence, and modeled outputs separate so a future approved data adapter can replace the synthetic input without changing the analytical contract.
