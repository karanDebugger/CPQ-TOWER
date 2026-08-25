# Phase B — Pentair-aligned frontend design scope

## Design direction

The frontend will adopt a restrained public-water-solutions visual language inspired by the official Pentair information architecture and public pages: dark blue structure, accessible green state accents, white and cool-gray surfaces, strong editorial headings, concise supporting text, grouped navigation, and clear product/solution context. The application will remain clearly labeled **CPQ Control Tower**, **Synthetic Demonstration**, and **DEMO-READY / NO-GO**; it will not present itself as an official Pentair product.

## Supported local transformation

The shell will group the existing routes into Overview, CPQ Operations, Intelligence, Scenarios, and Platform without changing route IDs or backend behavior. Global tokens will reduce arbitrary color variation, remove the purple dashboard accent, strengthen blue/green CTA and status semantics, and improve focus/hover treatment. Dashboard, Explorer, Exceptions, Controls, Decision Support, AI, and Configure will inherit the same surfaces and typography. Configure remains the highest-priority workflow and keeps its existing deterministic validation, pricing preview, quote, approval, simulated order, governance, and AI boundaries while receiving stronger product/workflow framing.

The implementation will use CSS and existing Lucide/shadcn primitives only. No copyrighted Pentair imagery, official logo asset, product photography, proprietary page content, real Pentair data, or unsupported internal design assumptions will be added. Existing data, calculations, authorization, routes, and error semantics will remain unchanged.

## Intentional non-goals

This is not a rebrand claim, production certification, new data model, backend rewrite, or external design-system import. It will not change analytical definitions, synthetic data, RBAC, control behavior, AI grounding, order simulation, or any external readiness gate. Authenticated E2E, disposable database, dependency remediation/risk acceptance, hosted Gitleaks/Trivy, and sustained benchmark/soak requirements remain BLOCKED / EXTERNAL / RED.

## Acceptance evidence

The visual change is complete only when the full local test, TypeScript, lint, production build, load, desktop, and mobile checks remain green; key route links still resolve; Configure retains its existing end-to-end behavior; and documentation records the public references, local changes, and production boundary.
