# ADR-0006: Documentation environment

- **Status:** Proposed
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team

## Context

Documentation is part of the system, not a byproduct (§23). It must show
foundations, component playgrounds, variants, states, themes, accessibility
notes, responsive testing, code examples and API docs — for a system whose base
case is plain HTML/CSS and which later gains three framework adapters.

The unusual constraint: **the documentation environment must not privilege a
framework**, or the docs quietly become the React documentation and the claim of
neutrality erodes.

## Decision

**Storybook 8**, introduced in stages that match the roadmap:

1. **Phase 1–2:** one Storybook using the **`html` renderer**, documenting
   tokens, foundations and Tier 1 components as plain markup and CSS. The
   framework-agnostic layer is therefore the *first* thing documented, and its
   examples are copy-pasteable into any stack.
2. **Phase 3+:** one Storybook per adapter package, joined into a single portal
   with **Storybook composition** (`refs`). Each component page can then show
   HTML, React, Angular and Vue side by side, sourced from the real packages.
3. **Foundations, principles, specs and governance** are authored as Markdown in
   `docs/` and surfaced as Storybook docs pages — one source, two readers.

Required addons: `@storybook/addon-a11y` (axe in the panel),
`@storybook/addon-docs` (autodocs from types), viewport, and a theme toolbar
that toggles `data-ds-theme` so every story is checkable in light and dark.

## Consequences

**Positive**

- The plain-HTML implementation is documented first, which keeps the neutrality
  claim honest and testable.
- Stories double as the fixtures for accessibility and visual regression tests —
  one artefact, three uses.
- Autodocs from TypeScript keeps API tables from drifting from the code.
- Composition avoids a monolithic Storybook that must import every framework.

**Negative**

- Multiple Storybooks means multiple builds and a composition portal to host.
  Accepted: the alternative couples all frameworks into one build.
- Storybook is a heavy dependency with frequent majors. Accepted: nothing else
  matches the playground/addon ecosystem, and it is a dev dependency only —
  it never reaches consumers.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| **Custom docs site (Astro + islands)** | Genuinely appealing — Astro can host React, Vue and Angular islands on one page, which fits this architecture well. Rejected for now on build-and-maintain cost and the loss of the a11y/controls/interaction addon ecosystem. This is the closest runner-up; revisit if Storybook composition proves awkward |
| **One Storybook with the React renderer** | Fastest path, but makes React the default reading of every component and buries the framework-agnostic layer. Rejected on principle, not on cost |
| **Docusaurus / VitePress** | Good for prose, no component playground or controls |
| **Markdown only** | No live examples, no state exploration, no a11y panel |
| **Styleguidist / Ladle** | Lighter, but weaker multi-framework and addon story |

## Revisit when

- Storybook composition hosting becomes painful, or a Storybook major forces a
  costly migration → re-evaluate the Astro option.
