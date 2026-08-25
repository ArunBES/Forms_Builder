# CLAUDE.md — Design System

Rules for AI-assisted contributions to the design system in this repository.

## Current phase

**Phase 1 is complete.** Two packages ship:

- [`@ds/tokens`](design-system/packages/tokens/README.md) — canonical tokens,
  six outputs, ten validation gates including contrast
- [`@ds/styles`](design-system/packages/styles/README.md) — cascade layers,
  reset, base element styles, three CSS gates

**Phase 2 is next:** layout primitives and Tier 1 components, as spec + CSS +
plain-HTML reference, with no framework involved. Framework adapters are
Phases 3–4 — if asked to build one now, say which phase it belongs to and
confirm before proceeding.

Before changing anything, run `pnpm verify` from `design-system/`. The gates
enforce most of the hard rules below mechanically; a change that fails one is a
change to reconsider, not a gate to work around. Component CSS goes in the
`ds.components` cascade layer, which is declared and currently empty by
design.

## Before implementing anything

1. Understand the requirement — what user problem, in which product?
2. Read the relevant architecture docs and ADRs.
3. Check whether the capability already exists.
4. Identify dependencies. Anything reaching *upward* through the layers is wrong.
5. Reuse existing tokens and components before creating new ones.
6. Propose the smallest maintainable solution.
7. Implement incrementally — spec, then CSS/core, then one adapter, then the rest.
8. Run validation: lint, tests, a11y, contrast, parity, bundle budget.
9. Record architecturally significant decisions as an ADR.

Never make large uncontrolled changes. A change touching tokens, components and
adapters at once cannot be reviewed properly — split it.

## Hard rules

- **No hardcoded design values.** Colours, spacing, typography, radii, shadows
  and durations come from tokens. A raw value needs a written justification in
  the component's spec and explicit reviewer agreement.
- **Components read semantic tokens**, never primitives.
- **`@ds/core` imports no framework.** Ever.
- **Adapters contain no CSS and no design decisions.**
- **Themes override semantic tokens only** — never component styles.
- **Never edit generated files.** Change the source and rebuild.
- **Accessibility is not deferrable.** WCAG 2.2 AA is the floor.
- **Never colour alone** to convey meaning.
- **Semantic HTML first**; ARIA only where HTML is insufficient.
- **The spec is the source of truth.** If code and spec disagree, the code is wrong.
- **No `!important`** in component CSS.

## Do not assume

Angular, React or Vue is primary. That a Figma library exists. That Material,
Bootstrap, Tailwind or PrimeNG is required. That a brand colour or typeface has
been chosen. Every one of these is an explicit, documented decision — check the
docs rather than inferring.

The existing Forms Builder app (Next.js, React 18, Tailwind) is a **consumer**
and informs sequencing. It does not make React the architecture.

## Key documents

Start with [docs/README.md](docs/README.md), then
[docs/architecture/DISCOVERY.md](docs/architecture/DISCOVERY.md).
Decisions and their rejected alternatives live in
[docs/architecture/adr/](docs/architecture/adr/).
