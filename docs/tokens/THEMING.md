# Theming

Status: **Proposed** (Phase 0). Decision: [ADR-0003](../architecture/adr/0003-theming-mechanism.md).

## Model

```text
Primitive tokens      #3d5abc, #8baaff, 16px, 200ms      (theme-invariant)
        ↓
Semantic tokens       color.action.primary.background     (the theming surface)
        ↓
Theme mapping         light | dark | high-contrast | brand-x
        ↓
Components            var(--ds-color-action-primary-background)
```

A theme reassigns semantic custom properties. **That is all a theme is.** It
contains no component selectors, no new class names, no overrides of `.ds-button`.

## Application

```html
<html data-ds-theme="dark">
```

```css
:root,
[data-ds-theme="light"] { --ds-color-background-canvas: #f5f7fb; color-scheme: light; }
[data-ds-theme="dark"]  { --ds-color-background-canvas: #222429; color-scheme: dark;  }
```

Four consequences worth stating explicitly:

- **Light is the `:root` default,** so a consumer who configures nothing still
  gets a correct, accessible interface.
- **Scoped theming is free.** Custom properties inherit, so `data-ds-theme` on
  any element re-themes its subtree — a dark panel in a light page needs no
  special support.
- **No flash of wrong theme.** The attribute is in the server-rendered HTML.
- **`color-scheme` is set per theme**, so native scrollbars, form controls and
  the browser's own UI follow along.

## System preference — opt in, never forced

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-ds-theme="light"]) { /* dark semantic values */ }
}
```

The `:not([data-ds-theme="light"])` guard is what makes an explicit user choice
win **in both directions** — a user on a dark OS can still choose light. Forcing
`prefers-color-scheme` removes a choice from the user; the system provides the
mechanism and lets the product decide.

## Adding a theme

1. Copy `theme/light.json`; reassign semantic values.
2. Run contrast validation — the theme fails the build if any documented pair
   misses its target.
3. Run completeness validation — every semantic token must be present.
4. Add a Storybook toolbar entry so every existing story is reviewable in it.
5. Ship. **No component changes.** If a component needs to change, the component
   was reading a primitive or hardcoding a value, and that is the bug.

Step 5 is the acceptance test for this whole architecture.

## High contrast

Planned for Phase 5. Additionally: raise all text pairs to 7:1, use pure
`neutral.0`/`neutral.950` for text, thicken borders to `borderWidth.thick`,
remove decorative shadows, and rely on `forced-colors` media queries where the
OS takes over.

## Brand themes

A brand theme may supply its own primitive colour ramp (generated the same way,
in OKLCH, validated the same way) and remap the semantic layer onto it.
Everything downstream — every component, in every framework — follows with no
code change.

## Anti-patterns

| Anti-pattern | Why it breaks |
|---|---|
| `[data-ds-theme="dark"] .ds-button { background: … }` | Component styles in a theme: now every new component needs theme work |
| Overriding a primitive in a theme | Breaks the invariant that `brand.700` means one colour everywhere |
| A theme that omits a token | Silent fallback to an inherited value; caught by CI |
| A separate stylesheet per theme | Duplicates every component rule; forces a network request to switch |
| JS-driven theme objects | Re-render on switch, framework-coupled, breaks plain HTML |
