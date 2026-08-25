# Architecture Decision Records

An ADR records a decision, the alternatives that were rejected, and why. The
rejected alternatives are the valuable part: they stop the team relitigating
settled questions and they make it obvious when a decision should be revisited
because its assumptions changed.

## Format

```text
# ADR-NNNN: Title
Status: Proposed | Accepted | Superseded by ADR-NNNN
Date · Deciders · Context · Decision · Consequences · Alternatives considered ·
Revisit when
```

## Index

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-framework-neutral-implementation-layer.md) | Framework-neutral implementation layer: CSS + headless core, not mandatory Web Components | Proposed |
| [0002](0002-canonical-token-format-and-pipeline.md) | DTCG JSON as canonical tokens, Style Dictionary v5 as transformer | Accepted, amended in Phase 1 |
| [0003](0003-theming-mechanism.md) | Theming via semantic CSS custom properties and a `data-ds-theme` attribute | Proposed |
| [0004](0004-css-authoring-and-delivery.md) | Plain CSS with native cascade layers and a `ds-` prefix | Proposed |
| [0005](0005-monorepo-and-tooling.md) | pnpm workspaces + Turborepo + Changesets | Proposed |
| [0006](0006-documentation-environment.md) | Storybook 8 with composition, starting from the `html` renderer | Proposed |

Phase 0 was approved, so these decisions are accepted. The status column tracks
what implementation has since confirmed or amended.
