# Phase D design-system scope

## Purpose

Phase D is a whole-website frontend transformation, not a change to CPQ business logic. The existing synthetic adapter, routes, tRPC contracts, analytics definitions, governance rules, AI grounding, authorization, and Configure → Quote → Approval → simulated Order workflow remain authoritative. The design target is a single Pentair-inspired industrial enterprise application using the existing CPQ Control Tower identity.

## Shared contract

| System area | Phase D contract |
|---|---|
| Color | Deep industrial navy for shell structure; white and very-light-gray canvas/surfaces; restrained green for valid/active states; muted blue/teal for information; amber/red only for warning/critical state. |
| Typography | Compact enterprise hierarchy using the existing font stack, clear page title, small uppercase eyebrow labels, readable body copy, and tabular numeric emphasis. |
| Geometry | Thin borders, restrained radius, subtle shadow, compact spacing, and consistent card/table containers. Avoid decorative gradients, glass effects, and consumer motion. |
| Navigation | Existing route IDs and grouped sections remain unchanged. Active state uses a clear green edge and blue surface; labels remain readable at desktop and mobile. |
| State | Existing synthetic, modelled, diagnostic, non-causal, DEMO-READY, and NO-GO labels remain visible. Status badges use the shared green/amber/red taxonomy. |
| Interaction | Existing buttons, selects, filters, drawers, pagination, and error/loading/empty states keep behavior. Phase D may improve shared styling and focus/hover treatment but must not replace working interactions with static mockups. |
| Configure | Configure is the priority workflow and retains its current three-area structure, explicit validation states, deterministic pricing preview, revision/audit trace, authorization, and downstream journey. |

## Transformation priorities

The first priority is shared surface consistency: shell, page header, cards, tables, badges, buttons, inputs, filters, empty/error/loading states, and chart containers should use the same tokens and spacing across every route. The second priority is Configure clarity: its workflow rail, form, live summary, validation, pricing, revision history, and downstream handoff must read as one professional workspace. The third priority is responsive safety: narrow screens must stack cards, preserve readable tables through intentional scrolling, avoid clipping, and keep primary actions reachable.

## Intentional non-goals

Phase D does not add a Pentair logo or proprietary asset, connect production data or systems, change route IDs, modify calculations, change the synthetic dataset, certify security, or pass any external production gate. It also does not introduce a new component library or rewrite stable pages into separate routes solely for visual reasons. Shared CSS and existing shared primitives are preferred for the transformation.
