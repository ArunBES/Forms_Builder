# Design System

A framework-agnostic, token-driven design system. The design system is the
product; React, Angular and Vue are consumers.

**Phase 1 complete.** `@ds/tokens` and `@ds/styles` both ship. See
[ROADMAP.md](../ROADMAP.md) for what comes next.

## Packages

| Package | Status | What it owns |
|---|---|---|
| [`@ds/tokens`](packages/tokens) | **Shipped** (0.1.0) | Canonical tokens: DTCG source, validation, six outputs |
| [`@ds/styles`](packages/styles) | **Shipped** (0.1.0) | Cascade layers, reset, base element styles |
| `@ds/core` | Phase 3 | Framework-free behaviour and contract types |
| `@ds/icons` | Phase 2 | SVG source, optimisation, metadata |
| `@ds/react` / `@ds/angular` / `@ds/vue` | Phases 3–4 | Thin bindings. No visual decisions permitted |

Packages are created when the roadmap reaches them. An empty package is a
maintenance obligation with no consumer.

## Getting started

```bash
cd design-system
pnpm install
pnpm build          # validate + emit every package's artefacts
pnpm test
pnpm verify         # what CI runs: validate, test, and check for artefact drift

# See it working — plain HTML, no build step, no framework:
#   packages/tokens/examples/tokens.html
#   packages/styles/examples/base.html   (no class attributes at all)
```

## Where things are

| | |
|---|---|
| Architecture, ADRs, governance | [`../docs`](../docs) — start at [DISCOVERY.md](../docs/architecture/DISCOVERY.md) |
| Design principles | [`../DESIGN_PRINCIPLES.md`](../DESIGN_PRINCIPLES.md) |
| Token strategy | [`../TOKEN_STRATEGY.md`](../TOKEN_STRATEGY.md) |
| Contributing | [`../CONTRIBUTING.md`](../CONTRIBUTING.md) |

## A note on this directory

The design system lives in `design-system/` as a self-contained pnpm workspace,
leaving the Forms Builder application at the repository root untouched and
still building with npm.

Whether the design system stays here, is hoisted to the repository root
alongside `apps/forms-builder`, or is extracted to its own repository is the
one structural question the Phase 0 proposal deliberately left open — see
[repository structure](../docs/architecture/REPOSITORY_STRUCTURE.md). This
layout keeps all three options cheap: nothing here depends on its own path.
