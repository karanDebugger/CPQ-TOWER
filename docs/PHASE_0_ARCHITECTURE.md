# Phase 0 — CPQ Control Tower Requirements Analysis and Architecture

## Purpose

This document is the implementation contract for the CPQ Control Tower Proof of Concept. The attached business-requirements source is the primary reference. The application is a **synthetic demonstration environment** and must never imply access to Pentair production systems, customer data, production savings, or actual organizational findings.

## Core philosophy

The requirements source defines the operating loop as:

> **MEASURE → IDENTIFY ROOT CAUSES → PRIORITIZE → CONTROL → PILOT → MEASURE AGAIN**

The PoC therefore treats analytics and controls as the foundation. AI is an optional intelligence layer that consumes traceable application facts and has a deterministic fallback.

## Synthetic pilot scope

**SYNTHETIC PILOT SCOPE — FOR DEMONSTRATION ONLY**

The PoC uses one fictional product family, one fictional channel, one fictional region, and one quote type: **AquaCore Commercial Pumping**, **Distributor Network**, **North India**, and **Standard Solution Quote**. The broader dataset retains additional fictional product families, channels, regions, and quote types so that the explorer can demonstrate breakdowns, but the headline pilot KPIs are scoped to this fictional slice.

No name, code, price, quote, customer, product, or performance result should be interpreted as a Pentair production record.

## Requirement traceability

| Source requirement | Application component | Status |
|---|---|---|
| Reproducible synthetic data with 10,000+ realistic records | Seeded generator with correlated failure patterns and configurable count | Implemented in Phase 1 |
| Configure → Price → Quote → Order handoff focus | Shared quote model, process map, KPI engine, explorer, controls | Implemented across phases |
| Data-quality layer before analytics | Validation service and quality score | Implemented in Phase 1 |
| KPI definitions with numerator, denominator, timestamps, assumptions, source, function | KPI definitions documentation and typed engine | Implemented in Phase 1 |
| Dynamic leakage categories and Pareto | Analytics service | Implemented in Phase 2 |
| Six reusable controls | Rule catalog and rule evaluation service | Implemented in Phase 3 |
| 0–100 explainable risk score with low/medium/high bands | Risk service with factor evidence | Implemented in Phase 2 |
| Executive dashboard, explorer, quote detail, exception center, root cause, controls | React application navigation and views | Implemented in Phase 4 |
| Secondary analytical intelligence | Explainable cycle-time anomaly signal based on the synthetic P90 baseline and rule evidence | Implemented in Phase 5 |
| Grounded assistant with deterministic fallback | Server procedure builds context from KPI/quote data; fallback handles common intents | Implemented in Phase 5 |
| Simulated before/after intervention | Explicit transform of synthetic baseline using documented control assumptions | Implemented in Phase 6 |
| Configurable business case | User-adjustable volume, hours, cost, expedite, margin protection, implementation and maintenance inputs | Implemented in Phase 6 |
| Docker and local run instructions | Dockerfile and docker-compose documentation, with the managed Node runtime remaining the deployment path | Phase 7 |

## Architecture

```text
Synthetic quote generator
        ↓
Validation + data-quality report
        ↓
Typed in-memory dataset / future database adapter
        ↓
KPI engine → leakage/Pareto → root causes → risk scoring
        ↓                         ↓
Reusable control engine       Grounded context builder
        ↓                         ↓
Exception queue / pilot model  Optional LLM + deterministic fallback
        ↓                         ↓
                    Control Tower React UI
```

The PoC uses an in-process analytical service so it remains fast and offline-capable in the managed web runtime. The service boundary is intentionally modular: a future approved data adapter can replace the generator without changing KPI, control, risk, or UI contracts.

## Data model

The core record is a `SyntheticQuote`, with grouped fields matching the source requirements.

| Domain | Fields |
|---|---|
| Quote | quoteId, createdAt, requestCompleteAt, releasedAt, productFamily, product, channel, region, quoteType, quoteStatus, orderStatus |
| Configuration | configurationStatus, options, compatibilityStatus, requiredAttributeStatus, configurationRevisionCount |
| Pricing | priceVersion, currentPriceVersion, basePrice, quotedPrice, discountPercentage, pricingException |
| Approval | approvalRequired, approvalStatus, approvalCreatedAt, approvalCompletedAt, approvalAgeHours |
| Process | reworkFlag, reworkCount, customerClarificationCount, documentComplete, exceptionFlag, exceptionType |
| Order | convertedToOrder, orderDate, requestedDate, promisedDate, actualDate |
| Derived | cycleTimeHours, riskScore, riskLevel, controlFindings, dataQualityFlags |

The future production adapter should map approved CPQ/ERP/CRM fields into this canonical model, preserve source lineage, and never silently discard invalid records.

## KPI definitions

| KPI | Definition | Numerator / denominator | Timestamp logic |
|---|---|---|---|
| Quote cycle time | Complete request receipt to approved quote release | Median, mean, and P90 of valid `releasedAt - requestCompleteAt` | Excludes unreleased quotes and invalid timestamps |
| First-time-right | Released quotes without internal correction, reconfiguration, or internal-attributable clarification | Eligible released quotes with rework = 0, clarification = 0 / eligible released quotes | Uses process flags from the synthetic record |
| Rework rate | Released quotes with one or more internal correction loops | Quotes with `reworkCount > 0` / eligible released quotes | Uses rework count at release |
| Exception rate | Quotes requiring manual pricing, configuration, or approval exception | Quotes with `exceptionFlag = true` / eligible quotes | Uses exception state in quote scope |
| Approval aging | Exception approval creation to completion | Median, P90, and aging buckets | Completed approvals only for completed-aging metrics; open approvals remain in operational queue |
| Quote-to-order conversion | Comparable approved quotes converted to orders | Converted approved quotes / comparable approved quotes | A 30-day synthetic lag assumption is documented; conversion is correlation, not causation |
| Clarification count | Customer clarification loops represented in the data | Sum and average by quote / scope | Counted before release |
| Price-book defects | Outdated or invalid quote price versions | Quotes where quote version < current version / eligible quotes | Evaluated at quote creation |

## Control-rule design

Rules are stored as data, not scattered conditionals. Each rule has an ID, name, description, condition, severity, action, configurable threshold, and enabled status. The six required rules are:

1. **Configuration compatibility:** flag/block incompatible options and show the offending combination, reason, and recommended action.
2. **Required attributes:** flag missing mandatory attributes.
3. **Price version:** flag a quote whose version is older than the current price version, showing both versions.
4. **Discount threshold:** require approval when discount exceeds the configurable threshold.
5. **Document completeness:** flag missing required documentation.
6. **Approval aging:** escalate approvals older than the configurable threshold.

## Risk methodology

Risk is deterministic and explainable. Each signal contributes weighted points, capped at 100. The bands are **LOW 0–39**, **MEDIUM 40–69**, and **HIGH 70–100**. Inputs include outdated price, incompatibility, missing attributes, high discount, approval requirement, approval aging, document incompleteness, rework, clarification loops, and unusual cycle time. Every score exposes contributing factors, evidence, and recommended action.

## UI structure

The interface uses an enterprise operations layout with persistent sidebar navigation and a clear synthetic-data banner. Screens are:

1. Executive Dashboard: scoped KPI cards, monthly exception/rework trend, Pareto, risk distribution, funnel, anomaly signal, and critical exceptions.
2. Quote Explorer: searchable/filterable quote table with product family, channel, region, quote type, status, configuration, risk, exception, approval, and order filters.
3. Quote Detail: risk analyzer, evidence, triggered controls, and timestamp snapshot; a full process timeline is not part of the offline PoC.
4. Exception Center: read-only synthetic operational queue with severity, age, owner, recommendation, status, type filtering, and age sorting; persistent workflow mutations are not part of the offline PoC.
5. Root Cause: dynamic Pareto and breakdowns by product, channel, region, type, period, category, and risk.
6. Control Rules: configurable rule catalog and evaluation counts.
7. Simulated Pilot: baseline vs modeled after-state with explicit assumptions.
8. Business Case: configurable modeled-benefit calculator.
9. AI Assistant: grounded questions with deterministic fallback when LLM is unavailable.
10. Data Quality / Methodology: quality score, correction log, scope, assumptions, and limitations.

## Intelligence approach

The first analytical intelligence capability is explainable cycle-time anomaly detection using the synthetic P90 baseline. It supplements, but does not replace, rule-based controls. The assistant receives only computed KPI summaries, Pareto results, risk evidence, and selected quote facts. When an LLM is unavailable, intent-matched deterministic responses answer common questions such as top leakage drivers, why rework changed, which quote needs attention, and what management should prioritize.

## Genuine ambiguities and resolutions

| Ambiguity | Resolution for this PoC |
|---|---|
| The source refers to an attached PDF, but the provided artifact is text content | Treat the provided content as the authoritative requirements source |
| No real product family, channel, region, thresholds, or price books are supplied | Use fictional labels and documented synthetic assumptions |
| No production schema or API is available | Use a canonical in-process model and future adapter boundary |
| “Before/after” could be mistaken for measured business performance | Label it as a reproducible simulated demonstration result and show the transformation assumptions |
| AI model/provider is unspecified | Make AI optional and keep deterministic fallback as the baseline |
| “Database/schema” could imply a production persistence layer | Provide typed schema and an application-ready adapter boundary; do not require production data or credentials for the offline demo |
| Quote conversion lag is unspecified | Use a documented 30-day synthetic comparison lag and expose the assumption |

## Implementation plan

Phase 1 establishes the generator, canonical schema, validation, KPIs, and documentation. Phase 2 adds leakage analysis, dynamic Pareto, root-cause breakdowns, API contracts, and risk. Phase 3 adds controls and operational findings. Phase 4 builds the frontend. Phase 5 adds analytical intelligence and the grounded fallback assistant. Phase 6 adds simulated intervention and business case. Phase 7 validates tests, UX, Docker/local instructions, and the 5–10 minute demo flow.

## Boundary

This PoC does not modify production systems, use production credentials, include real customer PII, bypass controls, scrape confidential data, or make claims about Pentair’s actual performance. Any future production integration must begin with approved access, data governance, security review, lineage, and Finance-approved benefit validation.
