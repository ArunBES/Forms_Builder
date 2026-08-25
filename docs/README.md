# Design System Documentation

**Phase 2 complete; Phase 3 under way.** Primitives, Tier 1 and the CSS-only
application shell all ship.

Start here: **[Discovery & Architecture Report](architecture/DISCOVERY.md)** —
the eight discovery answers in one document, with links to everything else.

| | |
|---|---|
| **Code** | [`design-system/`](../design-system/README.md) — the pnpm workspace |
| **Shipped** | [`@ds/tokens`](../design-system/packages/tokens/README.md) — canonical tokens, six outputs, ten validation gates |
| **Shipped** | [`@ds/styles`](../design-system/packages/styles/README.md) — cascade layers, reset, base element styles |
| **Next** | `@ds/core` — the shared behaviour Dialog, Menu, Tabs and Toast need |

## Top-level documents

| Document | What it answers |
|---|---|
| [DESIGN_PRINCIPLES.md](../DESIGN_PRINCIPLES.md) | What we optimise for, and how conflicts are resolved |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | How the layers fit together and how each technology consumes them |
| [TOKEN_STRATEGY.md](../TOKEN_STRATEGY.md) | Three token levels, canonical format, outputs, validation |
| [COMPONENT_STRATEGY.md](../COMPONENT_STRATEGY.md) | What a component is, build order, API rules, parity |
| [ACCESSIBILITY.md](../ACCESSIBILITY.md) | WCAG 2.2 AA target, rules, keyboard contracts, testing |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | How to propose and land a change |
| [ROADMAP.md](../ROADMAP.md) | What gets built, in what order, and why |

## Architecture

| Document | Contents |
|---|---|
| [DISCOVERY.md](architecture/DISCOVERY.md) | **The Phase 0 report — read first** |
| [REPOSITORY_STRUCTURE.md](architecture/REPOSITORY_STRUCTURE.md) | Packages, boundaries, and the open repo-shape question |
| [TOOLING.md](architecture/TOOLING.md) | Every tool and the requirement that justifies it |
| [TESTING_STRATEGY.md](architecture/TESTING_STRATEGY.md) | Six test layers, mapped to five failure modes |
| [adr/](architecture/adr/) | Six decision records with rejected alternatives |

## Design

| Document | Contents |
|---|---|
| [DESIGN_LANGUAGE.md](design/DESIGN_LANGUAGE.md) | Colour, typography, spacing, radius, elevation — with verified contrast |
| [MOTION.md](design/MOTION.md) | Duration, easing, reduced motion |
| [ICONOGRAPHY.md](design/ICONOGRAPHY.md) | Grid, stroke, sizing, accessibility, naming |
| [RESPONSIVE.md](design/RESPONSIVE.md) | Breakpoints, container queries, fluid sizing |
| *(contrast verification)* | Now owned by the token pipeline: `pnpm --filter @ds/tokens validate -- --contrast` |

## Tokens

| Document | Contents |
|---|---|
| [NAMING.md](tokens/NAMING.md) | The naming grammar and its rules |
| [PRIMITIVES.md](tokens/PRIMITIVES.md) | Level 1 — raw values |
| [SEMANTIC.md](tokens/SEMANTIC.md) | Level 2 — roles; the theming surface |
| [COMPONENT_TOKENS.md](tokens/COMPONENT_TOKENS.md) | Level 3 — rationed by design |
| [THEMING.md](tokens/THEMING.md) | How themes work and what they may not do |
| [PIPELINE.md](tokens/PIPELINE.md) | Source → validate → outputs |

## Components

| Document | Contents |
|---|---|
| [CONTRACT_TEMPLATE.md](components/CONTRACT_TEMPLATE.md) | The 16-section spec template |
| [PRIMITIVES.md](components/PRIMITIVES.md) | The twelve layout and content primitives |
| [INVENTORY.md](components/INVENTORY.md) | All 52 components + the parity matrix |
| [specs/](components/specs/) | Component specifications — Button, IconButton, Link, Badge/Tag, Avatar, Spinner, Card, Alert, Navigation/Breadcrumb |

## Governance

| Document | Contents |
|---|---|
| [TOKEN_GOVERNANCE.md](governance/TOKEN_GOVERNANCE.md) | Search → reuse → justify → create |
| [COMPONENT_GOVERNANCE.md](governance/COMPONENT_GOVERNANCE.md) | Nine-stage lifecycle, status labels |
| [QUALITY_GATES.md](governance/QUALITY_GATES.md) | The ten gates for `Stable` |
| [VERSIONING.md](governance/VERSIONING.md) | Semver, and what "breaking" means here |
