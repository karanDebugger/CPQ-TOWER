# KPI Definitions

| KPI | Definition | Numerator | Denominator | Timestamp logic | Assumption |
|---|---|---|---|---|---|
| Quote Cycle Time | Complete request receipt to approved quote release | Median, average, P90 of valid durations | Released quotes with valid timestamps | `releasedAt - requestCompleteAt` | Unreleased quotes excluded |
| First-Time-Right | Released quotes without internal correction, reconfiguration, or internal clarification | Eligible quotes with no rework and zero clarification | Eligible released quotes | State at release | Synthetic flags represent internal-attributable issues |
| Rework Rate | Quotes with one or more correction loops | `reworkCount > 0` | Released quotes | Rework recorded before release | Rework is a process signal, not a financial claim |
| Exception Rate | Quotes requiring manual pricing, configuration, or approval exceptions | `exceptionFlag = true` | All quote records | Exception state in record | Categories are synthetic |
| Approval Aging | Time from approval creation to completion | Median, P90, and aging buckets | Completed approvals for completed-aging metrics | `approvalCompletedAt - approvalCreatedAt` | Pending approvals remain visible operationally |
| Quote-to-Order Conversion | Comparable approved quotes converted to orders | Converted approved quotes | Comparable approved released quotes | Synthetic 30-day comparison lag assumption | Conversion is correlation, not causality |
| Customer Clarification Count | Clarification loops represented in data | Sum/average clarification count | Quotes in scope | Before release | Synthetic count |
| Price-book Defect Rate | Quotes using outdated price version | Outdated price-version quotes | Eligible quotes | Evaluated at quote creation | Quote version is retained, not silently overwritten |
| Data Quality Score | Composite of completeness, validity, consistency, duplicate, and timestamp quality | Component scores | Weighted average | Ingestion-time validation | Invalid records are flagged, not silently removed |

All metrics are computed in `server/cpq-engine.ts` from the canonical synthetic quote model. The executive overview uses the defined `PILOT_SCOPE` population for headline KPIs, while `portfolioKpis` remains available through the API for the full 10,000-record synthetic context. The UI should display synthetic/modelled labels wherever the result could be mistaken for production performance.
