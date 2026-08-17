# Phase 12 Capability Matrix

| Master domain | Status | Local evidence | Remaining disposition |
|---|---|---|---|
| Security / RBAC | GREEN locally | `assistantSecure` remains protected by `view:analytics`; unauthenticated retrieval is denied; existing permission-aware grounding is reused. | Enterprise identity and authenticated E2E remain EXTERNAL/BLOCKED. |
| Data / synthetic boundary | GREEN locally | Configuration evidence is derived from canonical in-memory Configure rules and the synthetic pilot quote scope; every record carries `syntheticOnly: true`. | Production data contracts remain DEFERRED. |
| CPQ controls | GREEN locally | Active rule, version, threshold, observed value, and deterministic control decision are exposed as structured evidence. | Production calibration remains EXTERNAL. |
| AI / grounded retrieval | GREEN locally / YELLOW production | Configuration evidence is included in authorized grounding; deterministic fallback explains configuration questions; optional LLM path receives the same structured context. | Hosted model evaluation, cost/latency monitoring, and production retrieval remain EXTERNAL/DEFERRED. |
| Explainability | GREEN synthetic | Fallback cites rule name/ID, version, threshold, observed value, quote ID, and decision while labeling the result modelled. | No production causal claim is made. |
| Audit / telemetry | GREEN locally / YELLOW persistence | Existing AI telemetry records fallback/configured path metadata; existing control audit/version seams remain unchanged. | Durable DB proof and central observability remain EXTERNAL. |
| Reliability | GREEN local baseline | LLM-unavailable and LLM-error fallback remains deterministic; local health/readiness load passes. | Sustained production-like soak remains EXTERNAL. |
| Testing | GREEN locally | 68 Vitest tests pass, including two configuration-aware assistant authorization/grounding regressions; TypeScript, lint, build, and load pass. | Authenticated E2E and hosted security remain BLOCKED. |
| Frontend / UX | GREEN baseline | Existing AI Assistant presentation remains intact, with visible synthetic/NO-GO status; no unnecessary redesign was introduced. | Enterprise accessibility audit remains DEFERRED. |
| DevOps / security | RED historical | Local checks pass; no scanner gate was weakened. | 48 dependency findings, hosted Trivy, security-owner disposition, and production certification remain RED/EXTERNAL. |
| Production decision | NO-GO | The feature is locally validated and synthetic/modelled only. | Production certification is not claimed. |
