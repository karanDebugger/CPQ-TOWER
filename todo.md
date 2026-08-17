# Project TODO

## Phase 0 — Requirements and architecture
- [x] Analyze attached CPQ Control Tower business-requirements source
- [x] Document supported requirements, synthetic assumptions, implementation decisions, ambiguities, and limitations
- [x] Document architecture, data model, KPI definitions, control-rule design, UI structure, AI/ML approach, and implementation plan

## Phase 1 — Foundation
- [x] Establish modular project structure and synthetic pilot scope
- [x] Implement reproducible synthetic quote generator with 10,000+ records
- [x] Implement database/schema and application data access
- [x] Implement data-quality pipeline and quality score
- [x] Implement KPI engine and KPI definitions documentation
- [x] Create initial project documentation and environment guidance (platform-managed secrets; no secrets required for demo)
- [x] Add foundation tests

## Phase 2 — Analytics
- [x] Implement leakage analysis and dynamic Pareto
- [x] Implement root-cause breakdowns and KPI APIs
- [x] Implement explainable risk scoring
- [x] Add analytics tests

## Phase 3 — Controls
- [x] Implement configuration compatibility control
- [x] Implement required-attribute control
- [x] Implement price-version control
- [x] Implement discount approval control
- [x] Implement document-completeness control
- [x] Implement approval-aging escalation
- [x] Implement reusable rule engine and tests

## Phase 4 — Frontend
- [x] Build executive dashboard
- [x] Build quote explorer and quote detail/risk analyzer
- [x] Build exception center
- [x] Build root-cause/Pareto view
- [x] Build control-rules view
- [x] Build data-quality and methodology views

## Phase 5 — Intelligence and pilot
- [x] Implement explainable analytical intelligence capability
- [x] Implement grounded AI assistant with deterministic fallback
- [x] Implement reproducible simulated before/after intervention
- [x] Implement configurable business-impact model

## Phase 6 — Validation and delivery
- [x] Add complete documentation and demo guide
- [x] Add Docker and local run instructions without production claims
- [x] Run unit/API/frontend tests and fix failures
- [x] Verify responsive UI visually
- [x] Save final project checkpoint and deliver version

## Validation gaps identified
- [x] Refactor control evaluation into a catalog-driven rule engine and add rule-level tests
- [x] Implement one explicit explainable intelligence feature beyond baseline risk scoring
- [x] Add modular grounded LLM path with deterministic fallback and tests

## Final validation gaps identified
- [x] Add API/router tests for overview, quote, quote list, business case, and assistant procedures
- [x] Add frontend interaction coverage for key dashboard flows
- [x] Verify desktop, tablet, and mobile responsive states including drawer and table behavior
- [x] Add rule-level tests for all six controls and enabled/disabled catalog behavior
- [x] Add assistant tests for LLM success, missing-environment fallback, and LLM-error fallback

## Post-build audit
- [x] Read and compare the new post-build audit evidence against the original requirements and master prompt
- [x] Classify each discrepancy and determine whether it is source-supported or out of scope
- [x] Fix only genuine source-supported correctness issues
- [x] Update affected documentation and audit record
- [x] Rerun tests, TypeScript validation, production build, and affected-screen verification
- [x] Save the audited project checkpoint and deliver the classified audit report

## Post-build audit follow-up
- [x] Add the required Quote Explorer date filter
- [x] Add Exception Center age, owner, status, filtering, and sorting evidence for the synthetic read-only queue
- [x] Remove or correct documentation claims about unsupported quote-detail timeline and exception owner/status workflows
- [x] Verify the updated Explorer and affected responsive screens
- [x] Save a new post-audit checkpoint and deliver the final audit report

- [x] Add direct URL view selection for auditable Explorer and Exception Center verification

## Final presentation validation
- [x] Audit the 10,000 synthetic-record versus 76 scoped-KPI distinction and all affected dashboard labels
- [x] Add only necessary explanatory presentation clarification without changing calculations
- [x] Run tests, TypeScript validation, production build, and final consistency verification

## Phase 2 enhancement request
- [x] Read and compare the latest Phase 2 reference with the current CPQ Control Tower implementation
- [x] Prioritize the highest-value source-supported Phase 2 changes and document the rationale
- [x] Implement only the selected Phase 2 changes without unnecessary redesign
- [x] Add or update tests and documentation for the selected changes
- [x] Run tests, TypeScript validation, production build, and affected-screen verification
- [x] Save the Phase 2 checkpoint and deliver the comparison and implementation report

## New execution brief
- [x] Read and map the latest execution brief against the current Phase 2 application
- [x] Prioritize the brief and document the minimal implementation scope
- [x] Implement the justified execution-brief capabilities incrementally
- [x] Add or update tests and documentation for the new capabilities
- [x] Run tests, TypeScript validation, production build, and responsive verification
- [x] Save the execution-brief checkpoint and deliver the implementation report
