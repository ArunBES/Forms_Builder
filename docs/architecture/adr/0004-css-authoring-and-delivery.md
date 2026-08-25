# ADR-0004: CSS authoring and delivery

- **Status:** Proposed
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team

## Context

Appearance is the part of a component that must be identical in every framework
(Principle 3). Whatever we choose must work in plain HTML with no build step,
inside Angular's view encapsulation, inside React/Vue SPAs, and alongside a
consumer's existing CSS — including the Tailwind used by this repository's
Forms Builder app.

## Decision

**Plain, hand-authored CSS**, shipped as a static stylesheet, using:

1. **Native cascade layers**, declared once in a fixed order:

   ```css
   @layer ds.reset, ds.base, ds.theme, ds.components, ds.utilities;
   ```

2. **A `ds-` prefix on every public class**, block/element/modifier shaped:
   `ds-button`, `ds-button__icon`, `ds-button--primary`, `ds-button--md`.
3. **State via attributes, not classes**, where HTML already has one:
   `:disabled`, `[aria-expanded="true"]`, `[data-loading]`, `:focus-visible`.
   State stays in one place and cannot drift between the DOM and the CSS.
4. **Only custom properties for design values.** A literal colour, spacing,
   radius, shadow or duration in component CSS is a lint error.
5. **Flat specificity** — single class or class + attribute. No IDs, no
   `!important`, no deep descendant chains.
6. **Logical properties** (`padding-inline`, `margin-block`, `inset-inline-start`)
   so RTL works without a mirrored stylesheet.
7. **Container queries** for component-level responsiveness; media queries
   reserved for page layout.
8. PostCSS only for autoprefixing and minification — never for inventing syntax.

## Consequences

**Positive**

- Works with a `<link>` tag and no toolchain — the plain-HTML consumer is a
  first-class citizen rather than an afterthought.
- Cascade layers give consumers a **predictable** override story: unlayered
  consumer CSS beats layered DS CSS regardless of specificity. The existing
  Forms Builder app's Tailwind utilities therefore win over DS component styles
  automatically, with no `!important` and no specificity escalation.
- One cacheable stylesheet shared by every framework on the page.
- Zero runtime cost; nothing to hydrate.
- RTL support is free rather than a second build.

**Negative**

- No build-time scoping, so a consumer *can* accidentally target our internals.
  Mitigated by the prefix, by documenting which classes are public API, and by
  treating internal class names as private (they may change in a minor version).
- Hand-authored CSS needs discipline. Mitigated by Stylelint rules that enforce
  points 4, 5 and 6 mechanically.
- Cascade layers require a modern browser. Accepted: they are broadly supported
  across current browsers, and in an unsupporting browser the styles still apply
  (layer ordering is the only thing lost).

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| **CSS-in-JS (Emotion, styled-components)** | Framework-coupled, runtime cost, breaks plain HTML, SSR complexity. Fails the primary requirement outright |
| **Tailwind as the DS implementation** | Makes a utility framework a hard dependency for every consumer, hides the component contract in markup, and contradicts §36. Tailwind *consuming* our tokens is supported and encouraged; Tailwind *being* the system is not |
| **Sass with nesting and mixins** | Adds a required build step for a benefit largely covered by native nesting and custom properties. May be used internally later, but must not appear in the published artefact |
| **CSS Modules** | Generated class names are not stable public API, and a plain-HTML consumer cannot use them |
| **Shadow DOM encapsulation** | Rejected with Web Components in ADR-0001 |
| **Utility-first DS output** | Pushes composition decisions to consumers, guaranteeing divergence (Principle 3) |

## Revisit when

- Consumers report real style collisions the prefix does not solve → consider
  `@scope` or shipping an additional shadow-DOM build.
