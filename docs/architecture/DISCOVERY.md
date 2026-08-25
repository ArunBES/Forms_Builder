# Discovery & Architecture Report

**Phase 0 output — approved. Phase 1 is under way.**
Date: 2026-08-25 · Prepared by: Design System Core

> **Status update.** This proposal was approved and implementation has begun.
> `@ds/tokens` is built and passing ([design-system/packages/tokens](../../design-system/packages/tokens/README.md)).
> The sections below are the proposal as approved; where implementation has
> since amended a decision, the amendment is recorded in the relevant ADR and
> in the package README's *Reconciliations* table.

This is the document to read first. It answers the eight discovery questions and
links to the detail behind each answer.

---

## Starting position

Greenfield. No design system, no Figma library, no component library, no brand
palette, no chosen typeface, no framework mandate.

One relevant fact about the ground we are standing on: this repository contains
a **Forms Builder** application — Next.js 14, React 18, Tailwind 3, a form
builder and a notices/letters generator. It is the system's first realistic
consumer. It informs *sequencing* (forms before navigation; React adapter first)
but it does **not** make React the architecture. That distinction is the spine
of everything below.

---

## A. Design principles

Ten principles, **ranked**, because unranked principles cannot resolve the
conflicts they exist to resolve:

```text
Accessibility → Predictability → Consistency → Clarity → Simplicity →
Reusability → Responsiveness → Scalability → Performance → Maintainability
```

Accessibility outranks everything: an inaccessible component is not a working
component. Performance sits below consistency because a slightly larger
stylesheet has a bounded, measurable cost, while an inconsistent system has an
unbounded one paid by every consumer forever.

Each principle carries a rationale, an enforcement mechanism, and a set of
anti-principles — things we will explicitly not do.

→ **[DESIGN_PRINCIPLES.md](../../DESIGN_PRINCIPLES.md)**

## B. Token architecture

Three levels, DTCG-aligned JSON as the canonical source, Style Dictionary v5 as
the transformer, CSS custom properties as the primary consumption mechanism.

```text
PRIMITIVE  color.brand.700 = #3d5abc            never used by components
SEMANTIC   color.action.primary.background       ← components read this; themes write this
COMPONENT  button.height.md = 40px               rationed; most components need none
```

Themes reassign **semantic tokens only** — never component styles. Adding a theme
is a data change that cannot break a component; adding a component cannot break
a theme. That property is the test the architecture is built to pass.

The pipeline validates before it emits: schema, references, naming, duplicates,
level-skipping, theme completeness, and **contrast**. The contrast gate turns an
accessibility regression into a build failure.

→ **[TOKEN_STRATEGY.md](../../TOKEN_STRATEGY.md)** ·
[naming](../tokens/NAMING.md) · [theming](../tokens/THEMING.md) ·
[pipeline](../tokens/PIPELINE.md) · [ADR-0002](adr/0002-canonical-token-format-and-pipeline.md)

### The design language

Created from scratch, and **verified rather than asserted** — every hex and every
ratio is generated rather than hand-picked, and reviewers can reproduce them:
`pnpm --filter @ds/tokens validate -- --contrast`. Phase 1 raised this from 18
pairs to **58 gated pairs across both themes, 0 failing.**

- Colour ramps generated in **OKLCH** at fixed hues, so step 700 is reliably
  text-safe on light and step 300 reliably text-safe on dark. That regularity is
  what makes dark theme a remapping rather than a redesign.
- Brand hue anchored on the indigo already in the Forms Builder app — documented
  continuity rather than an invented preference, and one number to change.
- Typography on a system font stack (no web font in v1; a brand face is a token
  swap), 16px body, ~1.2 modular scale in `rem`.
- 4px spacing base, sparse scale; radius scaled to surface size; two-layer
  shadows; motion tokens that collapse under `prefers-reduced-motion`.

Two findings worth surfacing to reviewers:

1. White on `brand.600` measures **4.44:1** — it would pass casual review and
   fail an audit. Primary action therefore uses `brand.700` (6.20:1).
2. No brand mid-tone carries white text accessibly, so the **dark theme inverts
   the primary action** (light fill, dark ink, 6.87:1) instead of reusing the
   light one. This is the clearest possible demonstration of why the semantic
   layer exists.

→ **[DESIGN_LANGUAGE.md](../design/DESIGN_LANGUAGE.md)**

## C. Technology architecture

**The decision that defines the system.** A component is split into three parts;
two of them are genuinely framework-neutral:

| Part | Package | Framework-neutral? |
|---|---|---|
| Appearance | `@ds/styles` — plain CSS, token-driven | Yes, it is CSS |
| Behaviour | `@ds/core` — headless TS: focus, keyboard, ARIA, state | Yes, imports no framework |
| Binding | `@ds/react` / `@ds/angular` / `@ds/vue` | The only framework-specific code, deliberately too thin to hold a design decision |

Consequences: static components work in **plain HTML with zero JavaScript**;
accessibility behaviour is written and fixed **once** for all three frameworks;
SSR works everywhere because the base case is HTML plus CSS.

**Web Components were evaluated as the mandatory layer and rejected** — for this
system, on these constraints — because of SSR/hydration friction, cross-shadow-root
ARIA reference limits (which damage exactly the label/error-association patterns
we care most about), form participation complexity, and React 18 interop. They
remain the right tool for plain-HTML consumers, so `@ds/elements` stays on the
roadmap as an optional distribution target rather than being ruled out.

→ **[ARCHITECTURE.md](../../ARCHITECTURE.md)** ·
**[ADR-0001](adr/0001-framework-neutral-implementation-layer.md)** (full
alternatives analysis) · [ADR-0004](adr/0004-css-authoring-and-delivery.md)

## D. Component architecture

A component is **four artefacts**: specification (the source of truth), CSS,
optional headless behaviour, and thin bindings. The spec is written and reviewed
*before* implementation; where spec and code disagree, the code has a bug.

- Foundations (12 layout/content primitives) before components.
- Five tiers, 52 components inventoried — an inventory, not a commitment.
- Identical prop names, values and semantics in every framework; only binding
  syntax differs.
- Composition over configuration; `variant` names intent, never appearance.
- A [parity matrix](../components/INVENTORY.md#parity-matrix) published by CI, so
  divergence is visible by default. A component ships `Experimental` until every
  applicable adapter is complete — this is the rule that stops the system
  becoming "a React library with two afterthoughts".

The [contract template](../components/CONTRACT_TEMPLATE.md) was validated by
writing a real spec against it: **[Button](../components/specs/button.md)**.
Drafting it surfaced three decisions that would otherwise have been improvised
during implementation — that `loading` must not set `disabled` (it drops focus
mid-action), that the label must stay visible while loading (it prevents a width
jump and keeps the status readable), and where `aria-disabled` belongs instead of
`disabled`. That is the template earning its keep before any code exists.

→ **[COMPONENT_STRATEGY.md](../../COMPONENT_STRATEGY.md)**

## E. Documentation architecture

Storybook 8, staged to match the roadmap: the `html` renderer first, so the
**framework-agnostic layer is the first thing documented** and its examples are
copy-pasteable into any stack; then one Storybook per adapter, joined by
composition, so each component page shows HTML, React, Angular and Vue side by
side from the real packages.

Markdown in `docs/` is surfaced as Storybook pages — one source, two readers.
Stories double as the fixtures for accessibility and visual tests, so writing a
story creates coverage and documentation cannot drift from what is tested.

→ **[ADR-0006](adr/0006-documentation-environment.md)**

## F. Testing architecture

Six layers, each aimed at a specific design-system failure mode rather than at a
coverage number:

| Failure mode | Defended by |
|---|---|
| Framework drift | **Contract tests** — one spec run against every adapter |
| Accessibility regression | Token contrast gate, axe in real browsers, manual keyboard + screen reader |
| Visual regression | Playwright screenshots across variants, states, themes, viewports |
| Contract violation | Unit tests asserting the spec, not the implementation |
| Theme incompleteness | Pipeline completeness validation |
| Integration breakage | Real apps per framework, **plus a no-build HTML page as the control case** |

Automated accessibility testing is treated as a floor, never a pass: manual
keyboard and screen-reader verification is a required, recorded gate.

→ **[TESTING_STRATEGY.md](TESTING_STRATEGY.md)**

## G. Governance

Tokens and components both follow "search, reuse, justify, then create". Most
token requests should end at "reuse" — and a request that arises because someone
could not *find* an existing token is treated as a documentation bug, not
resolved by adding a duplicate.

Components follow a nine-stage lifecycle and reach `Stable` only after **ten
quality gates**, all of them, with no partial credit.

Governance that depends on discipline decays, so the enforceable rules are
mechanical: naming, layering, duplicates, theme completeness, contrast, no raw
values in CSS, no primitives in component CSS, no framework in `@ds/core`, no
hand-edited generated files. Each is a build failure. None needs a reviewer to
notice.

→ [token governance](../governance/TOKEN_GOVERNANCE.md) ·
[component governance](../governance/COMPONENT_GOVERNANCE.md) ·
[quality gates](../governance/QUALITY_GATES.md) ·
[versioning](../governance/VERSIONING.md)

## H. Roadmap

| Phase | Delivers | Leaves behind something usable |
|---|---|---|
| **0** *(now)* | Discovery & architecture | This proposal |
| **1** | `@ds/tokens` + pipeline + `@ds/styles`, light/dark, CI | Forms Builder can adopt tokens before any component exists |
| **2** | 12 primitives + 8 Tier 1 components as **spec + CSS + HTML**, icons | Framework-agnosticism proven with no framework present |
| **3** | `@ds/core` + `@ds/react` + 8 form components; **migrate Forms Builder** | The first real consumer, migrated |
| **4** | Angular + Vue adapters, parity enforced in CI | Multi-framework parity demonstrated by tests |
| **5** | Tier 3 & 4 (Dialog, Menu, Tooltip…), high-contrast theme | The components that justify `@ds/core` |
| **6** | Tier 5, CLI, `@ds/elements` if needed, 1.0.0 | Ergonomics, once the system is proven |

Sequencing rules: tokens before components (components on hardcoded values must
be rewritten, not refactored); plain HTML/CSS before any framework (neutrality is
unprovable once it is retrofitted); React first because the only real consumer
today is React, with parity enforced from Phase 4; CLI last, because scaffolding
an unvalidated structure entrenches mistakes.

→ **[ROADMAP.md](../../ROADMAP.md)**

---

## Decisions requiring a reviewer, not an architect

Everything above is a recommendation with a rationale. These five need a
decision from the team, because they depend on facts the architecture does not
own:

1. **Repository shape.** Design system in this repo alongside Forms Builder, or
   extracted? Recommendation: same repo for Phases 1–3, extract after. This is
   the one genuinely open structural question →
   [repository structure](REPOSITORY_STRUCTURE.md).
2. **Brand identity.** The 268° indigo inherits the existing app's colour. If a
   brand exists or is planned, changing it now costs one number; after adoption
   it costs a migration.
3. **Typeface.** System stack is the v1 default. Is a brand face intended?
4. **Density.** One density in v1. A compact mode affects the spacing base unit —
   which is why the scale is named by multiplier, so the answer is cheap either
   way, but it should be a known answer.
5. **High contrast timing.** Architected for, scheduled Phase 5. Does any
   consumer need it sooner?

## What Phase 0 deliberately did not include

No packages, no components, no tokens.json, no framework code — implementation
began only after approval. Phase 1 has since delivered `@ds/tokens`; components
and framework packages remain unbuilt, per the roadmap.

The one piece of executable code in this phase was `palette-verification.js`,
which existed so the colour proposal could be reproduced rather than taken on
trust. Phase 1 replaced it with the token pipeline's contrast validator, and the
script was removed — two contrast checkers would be exactly the duplication the
system forbids.

## Review checklist

```text
[ ] Architecture — the three-part split; Web Components as target, not substrate
[ ] Token strategy — three levels; DTCG + Style Dictionary; contrast as a build gate
[ ] Design principles — the ranking, especially accessibility above all
[ ] Component strategy — spec-first; parity gates "stable"; tier order
[ ] Technology choices — pnpm/Turborepo/Vitest/Playwright/Storybook
[ ] Repository structure — same repo or separate (open question)
[ ] Roadmap — phase order and what each phase leaves usable
[ ] The five open decisions above
```

**Approved. Phase 1 began with `@ds/tokens`, which is now complete.**
