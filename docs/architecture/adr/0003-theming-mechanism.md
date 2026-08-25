# ADR-0003: Theming mechanism

- **Status:** Proposed
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team + Design

## Context

The system must support light and dark now, and high-contrast plus per-brand
themes later, without duplicating component styles per theme (§10 of the brief).

## Decision

Themes are **CSS blocks that reassign semantic custom properties**. Nothing else.

```css
/* Default = light, so an unthemed page is still correct */
:root,
[data-ds-theme="light"] {
  --ds-color-background-canvas:  #f5f7fb;
  --ds-color-text-primary:       #35383e;
  --ds-color-action-primary-background: #3d5abc;
}

[data-ds-theme="dark"] {
  --ds-color-background-canvas:  #222429;
  --ds-color-text-primary:       #f5f7fb;
  --ds-color-action-primary-background: #8baaff;
}
```

Rules:

1. Themes override **semantic** tokens only — never primitives, never component
   selectors.
2. Applied with the attribute **`data-ds-theme`** on any element. Because custom
   properties inherit, this themes a subtree, so a dark panel inside a light page
   needs no extra machinery.
3. **Light is the default at `:root`**, so a consumer who ships nothing still
   gets a correct, accessible UI.
4. System preference is **opt-in**, via an explicit stylesheet or a one-line
   consumer script — never forced:

   ```css
   @media (prefers-color-scheme: dark) {
     :root:not([data-ds-theme="light"]) { /* dark semantic values */ }
   }
   ```

   The `:not([data-ds-theme="light"])` guard is what allows an explicit user
   choice to beat the system preference in both directions.
5. Every theme must define **every** semantic token. CI enforces completeness.
6. `color-scheme` is set per theme so native controls, scrollbars and form
   widgets follow.

## Consequences

**Positive**

- Adding a theme is a data change; it cannot break a component.
- Adding a component cannot break a theme (it consumes existing semantics).
- Theme switching is instant, with no re-render and no JS in the critical path.
- Nested and scoped theming work for free through inheritance.
- Server-rendered pages can set the attribute in HTML — no flash of wrong theme.

**Negative**

- Custom properties are not available to `@media` queries or to older build-time
  tooling. Acceptable: theming is a runtime concern by design.
- A missing custom property falls back silently to `unset`/inherited value.
  Mitigated by theme-completeness validation in CI.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| **Class-based (`.theme-dark`)** | Works, but participates in specificity and collides with consumer class names. `data-*` is inert, self-documenting, and trivially set server-side |
| **Separate full stylesheet per theme** | Duplicates every component rule per theme — exactly what §10 prohibits. Also forces a network round trip to switch |
| **`prefers-color-scheme` only** | Removes the user's ability to choose independently of the OS; cannot express brand themes at all |
| **JS theme object + CSS-in-JS** | Runtime cost, re-render on switch, framework-coupled, breaks plain-HTML consumers |
| **`light-dark()` CSS function only** | Elegant for two themes, but caps the system at exactly two — high-contrast and brand themes are stated requirements. May be used *inside* theme definitions later as a convenience |

## Revisit when

- A third and fourth brand theme exist → consider generating theme CSS per brand
  at build time rather than shipping all themes in one file.
