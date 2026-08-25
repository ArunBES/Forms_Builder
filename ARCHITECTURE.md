# Design System Architecture

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Related: [ADRs](docs/architecture/adr/) · [TOKEN_STRATEGY.md](TOKEN_STRATEGY.md) ·
[COMPONENT_STRATEGY.md](COMPONENT_STRATEGY.md) ·
[Repository structure](docs/architecture/REPOSITORY_STRUCTURE.md) ·
[Tooling](docs/architecture/TOOLING.md)

## 1. The central claim

**The Design System is the product. React, Angular and Vue are consumers.**

That claim is only true if a framework can be deleted without the system
losing any information. This architecture is arranged so that removing
`packages/react` deletes zero design decisions, zero visual truth, and zero
accessibility behaviour.

## 2. Layer model

```text
   Design Language          Human decisions: colour, type, space, motion, voice
          │                 Source: docs/design/
          ▼
   Design Tokens            DTCG JSON. Primitive → Semantic → Component
          │                 Source: packages/tokens/src/
          ▼
   Foundation               Reset, base CSS, layout primitives, theming
          │                 Source: packages/styles/
          ▼
   Component Specification  Contract: anatomy, states, keyboard, a11y, API
          │                 Source: docs/components/specs/
          ▼
   Framework-Agnostic       CSS classes (visual) + headless TS behaviours
   Components               Source: packages/styles/, packages/core/
          │
          ▼
   Framework Adapters       Thin bindings. No visual decisions permitted.
          │                 Source: packages/react|angular|vue/
          ▼
   Applications             e.g. this repo's Forms Builder app
```

Information flows **downward only**. An adapter may never introduce a colour, a
spacing value, a keyboard behaviour, or an ARIA attribute that does not exist in
the layer above it. This is the single invariant that makes the system
framework-agnostic in fact rather than in aspiration.

## 3. The framework-neutral layer — decision

Full reasoning and rejected alternatives: **[ADR-0001](docs/architecture/adr/0001-framework-neutral-implementation-layer.md)**.

We split "a component" into three independently framework-neutral parts:

| Part | Package | Nature | Framework-neutral? |
|---|---|---|---|
| **Appearance** | `@ds/styles` | Plain CSS, `ds-` prefixed classes, token-driven | Yes — it is CSS |
| **Behaviour** | `@ds/core` | TypeScript: state machines, focus management, keyboard maps, ARIA attribute derivation. Operates on plain DOM refs and plain state. | Yes — no framework imports |
| **Binding** | `@ds/react`\|`angular`\|`vue` | Lifecycle, rendering, event plumbing only | Framework-specific by definition |

The binding layer is the only framework-specific code, and it is deliberately
too thin to hold a design decision.

**Web Components are a distribution target, not the substrate.** A future
`@ds/elements` package can wrap the same `@ds/core` + `@ds/styles` for plain
HTML, CMS templates and server-rendered pages. We rejected making custom
elements the *mandatory* layer for every consumer because of SSR/hydration
friction, cross-root ARIA reference limits, form participation complexity, and
React 18 interop — this repository's own app runs React 18. See ADR-0001.

## 4. Package topology

```text
@ds/tokens ──────► @ds/styles ──────┐
     │                  │           │
     │                  ▼           ▼
     └──────────► @ds/core ────► @ds/react ────► apps
                     │      ├──► @ds/angular ─► apps
                     │      └──► @ds/vue ─────► apps
                     │
@ds/icons ───────────┘
```

Rules:

- `@ds/core` must not depend on React, Angular, Vue, or any DOM framework.
- Adapters must not depend on each other.
- Adapters depend on `@ds/core` for behaviour and `@ds/styles` for appearance.
- No package may reach *upward* (e.g. `@ds/tokens` never imports `@ds/styles`).

An import-boundary lint rule enforces this; it is the architecture's tripwire.

## 5. How each technology consumes the system

### HTML + CSS (no build step)

Link two stylesheets, use documented class names. Fully functional for static
components (Button, Badge, Card, Alert, form controls) with zero JavaScript.

```html
<!-- Everything in one request: tokens, cascade layers, reset, base -->
<link rel="stylesheet" href="@ds/styles/dist/ds.full.css">

<!-- Or keep tokens separate, to cache or theme them independently -->
<link rel="stylesheet" href="@ds/tokens/dist/tokens.css">
<link rel="stylesheet" href="@ds/styles/dist/ds.css">

<button class="ds-button ds-button--primary ds-button--md" type="button">
  Save form
</button>
```

Both files ship today. The `ds-button` classes arrive in Phase 2 — until then,
semantic HTML is already styled by the base layer, with no classes at all.

Structural HTML for every component is published in its spec, so an
implementation in any templating language (Jinja, Blade, Razor, Liquid) is a
copy-paste plus token-driven CSS.

### JavaScript / TypeScript (no framework)

Add `@ds/core` for interactive components:

```ts
import { createDialog } from "@ds/core/dialog";

const dialog = createDialog(element, { onClose: () => {} });
dialog.open();   // focus trap, inert background, Esc handling, ARIA wiring
```

`@ds/core` ships typed contracts (`ButtonProps`, `DialogState`) that adapters
re-export, so the TypeScript surface is identical everywhere.

### React

```tsx
import { Button } from "@ds/react";
<Button variant="primary" size="md" loading={saving}>Save form</Button>
```

### Angular

```html
<ds-button variant="primary" size="md" [loading]="saving">Save form</ds-button>
```

### Vue

```vue
<DsButton variant="primary" size="md" :loading="saving">Save form</DsButton>
```

Same prop names. Same values. Same DOM. Same CSS classes. Same accessibility
tree. Verified by cross-adapter contract tests (see
[Testing strategy](docs/architecture/TESTING_STRATEGY.md)).

## 6. Styling architecture

Full reasoning: **[ADR-0004](docs/architecture/adr/0004-css-authoring-and-delivery.md)**.

- Plain CSS, authored with native **cascade layers**:

  ```css
  @layer ds.reset, ds.base, ds.theme, ds.components, ds.utilities;
  ```

- All public class names are prefixed `ds-`; block/element/modifier shape
  (`ds-button`, `ds-button__icon`, `ds-button--primary`).
- Component CSS reads **only** from CSS custom properties. A raw hex, px
  spacing value or shadow literal in component CSS is a lint error.
- Because DS CSS lives in named layers, any *unlayered* consumer CSS — including
  the Tailwind utilities used by this repository's existing Forms Builder app —
  wins over it automatically, without `!important` and without specificity wars.

## 7. Theming architecture

Full reasoning: **[ADR-0003](docs/architecture/adr/0003-theming-mechanism.md)**.

```text
Primitive tokens   (colour.brand.700 = #3d5abc)          — never themed
        ↓
Semantic tokens    (colour.action.primary.background)     — the theming surface
        ↓
Theme mapping      light / dark / high-contrast / brand   — reassigns semantics
        ↓
Components         var(--ds-color-action-primary-background)
```

A theme is a CSS block that reassigns semantic custom properties. It never
contains component selectors. Adding a theme cannot break a component, and
adding a component cannot break a theme.

```css
:root,
[data-ds-theme="light"]      { --ds-color-background-canvas: #f5f7fb; }
[data-ds-theme="dark"]       { --ds-color-background-canvas: #222429; }
```

Scoped theming (a dark panel inside a light page) works because custom
properties inherit — `data-ds-theme` on any element re-themes its subtree.

## 8. Accessibility architecture

Accessibility lives in the layer that all frameworks share:

- **Semantics** — in the spec's required DOM, so every adapter renders the same
  elements and roles.
- **Behaviour** — focus trap, roving tabindex, typeahead, `aria-expanded`
  bookkeeping live in `@ds/core`, written once.
- **Visibility** — focus ring, target size, contrast come from tokens and CSS.

Consequence: an accessibility bug is fixed once, in one place, for all three
frameworks. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

## 9. Build and distribution

- Tokens build first (`@ds/tokens` → CSS/SCSS/TS/JS/JSON), everything else
  depends on that output.
- Packages publish ESM + type declarations; `@ds/styles` publishes plain CSS.
- Generated files are build artefacts, never edited, and CI fails if a
  regenerated build differs from what was committed.
- Versioning is semver per package via Changesets; see
  [docs/governance/VERSIONING.md](docs/governance/VERSIONING.md).

## 10. What is deliberately deferred

| Deferred | Until |
|---|---|
| Web Components package (`@ds/elements`) | A non-framework consumer actually exists |
| Design System CLI | Component count makes scaffolding by hand painful (~15+) |
| Figma library / token round-trip | Design tooling decision is made (Phase 1 exit) |
| Visual regression at scale | Tier 1 components are stable |
| SSR-specific packaging | First non-Next.js SSR consumer appears |

Deferring these is a decision, not an oversight: each is recorded so it can be
revisited on evidence rather than guessed at now.
