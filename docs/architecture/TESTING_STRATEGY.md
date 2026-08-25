# Testing Strategy

Status: **Proposed** (Phase 0). Tooling: [ADR-0005](adr/0005-monorepo-and-tooling.md).

## What we are actually defending against

A design system's characteristic failures are not ordinary application bugs:

1. **Drift** — React and Angular slowly diverge.
2. **Accessibility regression** — a refactor silently removes a focus ring.
3. **Visual regression** — a token change alters forty components at once.
4. **Contract violation** — the code stops matching its spec.
5. **Theme incompleteness** — a new token is added to light but not dark.

The test layers below map one-to-one onto those five. Coverage percentage is not
a goal; covering these five is.

## Layers

### 1. Token tests — *fastest, cheapest, highest leverage*

Run in the token pipeline before emit ([pipeline](../tokens/PIPELINE.md)):
schema, references, naming, duplicates, layering, theme completeness, contrast.

Defends against: **contract violation, theme incompleteness, accessibility
regression**. Runs in seconds and catches errors that would otherwise surface as
a visual diff across every component at once.

### 2. Unit tests — Vitest

Per component: behaviour, events, state transitions, API contract, prop
defaults, edge cases (empty content, long content, missing optional props).

Tests assert against the **spec**, not the implementation. A test that breaks
when the internals are refactored, without any behaviour change, is a bad test
and gets rewritten.

### 3. Contract tests — the anti-drift layer

One spec, executed against **every** adapter:

```text
For each component, for each adapter:
  render with identical props
    → assert identical DOM structure
    → assert identical CSS classes
    → assert identical accessibility tree (role, name, state)
    → assert identical event payloads
```

Defends against: **drift**. This layer is what makes "framework agnostic" a
tested property rather than an aspiration, and it is the layer most design
systems lack.

### 4. Accessibility tests — Playwright + axe-core

Per component, per variant, per theme: axe rules, keyboard sequences from the
spec's keyboard table, focus order and restoration, focus visibility, target
size, zoom and reflow at 200% and 320px.

Run in **real browsers**. jsdom cannot faithfully report focus, `:focus-visible`
or computed contrast — precisely the things this layer exists to check.

**Automated a11y testing is a floor.** Manual keyboard and screen-reader
verification is a required, recorded gate; axe catches roughly a third of real
issues and is blind to whether an announcement makes sense.

### 5. Visual regression — Playwright screenshots

Per component: every variant × size × state, in light and dark, at three
viewports, including `:hover` and `:focus-visible`.

Defends against: **visual regression**. Baselines are reviewed and approved by a
human; an unreviewed auto-accepted baseline is worse than no baseline.

Deferred to Phase 2 — visual regression on a system with three components costs
more than it returns.

### 6. Integration tests — per framework

A real app per adapter (Next.js/React, Angular CLI, Vite/Vue) plus a
no-build-step HTML page, verifying: install and import work, SSR produces correct
markup, tree-shaking drops unused components, types resolve, theming works
end-to-end.

The plain-HTML target is not an afterthought here — it is the control case. If
it breaks, the framework-agnostic claim has broken.

## Test matrix

| Layer | Tool | Speed | Runs on |
|---|---|---|---|
| Token | Custom validators | seconds | Every commit |
| Unit | Vitest | seconds | Every commit |
| Contract | Vitest + adapters | seconds | Every commit |
| Accessibility | Playwright + axe | minutes | Every PR |
| Visual | Playwright screenshots | minutes | Every PR |
| Integration | Per-framework apps | minutes | Every PR |
| Screen reader | Manual | hours | Every release |

## Stories as fixtures

Storybook stories are the fixtures for accessibility, visual and interaction
tests. Writing a story therefore *creates* test coverage, and documentation
cannot drift from what is tested. One artefact, three jobs.

## CI

```text
commit → lint (ESLint, Stylelint, import boundaries)
       → token validate
       → typecheck
       → unit + contract tests
       → build all packages
       → rebuild-and-diff check on generated artefacts
       → a11y + visual + integration (PR only)
       → bundle size budget
```

Fast checks first, so the common failure is reported in under a minute.

## Definition of tested

A component is tested when every documented **state**, every documented **key**,
every documented **variant** in every **theme**, its **API contract in every
adapter**, and its **accessibility tree** are covered. Not when a percentage is
reached.
