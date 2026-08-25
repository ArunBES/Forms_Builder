# Card

Status: **Stable (CSS + spec)** · Tier: 5 (shipped early) · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

Shipped ahead of its tier because every application needs it, whatever kind it is.

## 1. Purpose

Groups related content on a surface, so a page of items reads as a set of things
rather than a wall of text.

A Card is **not** a layout primitive. If all you need is padding and a border,
use `Box`. A Card adds a semantic promise: the contents belong together and
usually represent one entity.

## 2. Anatomy

```html
<article class="ds-card">
  <img class="ds-card__media" src="…" alt="">
  <div class="ds-card__header">…</div>
  <div class="ds-card__body">…</div>
  <div class="ds-card__footer">…</div>
</article>
```

All four regions are optional. The element is the author's choice — `<article>`
for a self-contained item, `<section>` with a heading, or a `<li>` inside a list.
The component does not pick, because only the author knows what the card *is*.

## 3. Variants

| Variant | Intent |
|---|---|
| *(default)* | Resting surface with an edge and elevation 1 |
| `flat` | No shadow — for cards inside an already-elevated surface |
| `raised` | Elevation 2 — for a card that genuinely sits above its siblings |
| `subtle` | Muted surface, for a placeholder or an empty state |
| `linked` | The whole card is a hit target. See §10 |

## 4. Sizes

None. A Card is sized by its container. Its internal padding uses
`space.inset.lg` at every size, because a card whose padding changed with its
width would break the vertical rhythm of a grid of cards.

## 5. States

`default`, plus `hover` and `focus-visible` **only** when `linked`. A card that
is not interactive has no hover state, because a hover response on a static
surface suggests it can be clicked.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `variant` | `"default" \| "flat" \| "raised" \| "subtle"` | `"default"` | No | |
| `as` | element | `"article"` | No | The rendered element |
| `linked` | `boolean` | `false` | No | Stretches an inner link across the card |

## 7. Events

None. Interaction belongs to the controls inside it.

## 8. Slots / content

`media` · `header` · `body` · `footer`. Padding collapses between adjacent
regions so a header sitting directly on a body does not produce a double gap.

## 9. Keyboard behaviour

Not applicable for a plain Card. When `linked`, the inner anchor supplies
`Tab` and `Enter` — the card itself is never focusable.

## 10. Accessibility

**The whole-card-clickable problem** is the one thing this component has to get
right, and the usual solution is wrong. A `<div onclick>` wrapper is not
focusable, has no role, is not announced as a link, and cannot be opened in a
new tab.

`linked` instead stretches a **real `<a>`** across the card with a positioned
pseudo-element:

- The accessible name comes from the link text, not the card.
- The focus ring is drawn on the **card** (via `:has(a:focus-visible)`) while
  focus genuinely lives on the anchor, so the visual and the reality agree.
- Text inside the card remains selectable outside the link's own text.
- Anything that must not be swallowed — a menu button, a checkbox — goes in
  `.ds-card__actions`, which sits above the overlay.

Other rules:

- A card in a list of cards belongs in a `<ul>`/`<li>`, so the count is
  announced. A grid of `<div>`s announces nothing.
- Card headings must fit the page's outline. Use `Heading` with
  `data-ds-level` for size, not a heading tag chosen for its appearance.
- `alt=""` on decorative media. A card image that duplicates the title is
  decorative.

## 11. Responsive behaviour

Fills its grid track and reflows with it. Content wraps rather than truncating,
because a card is usually the only place its text appears.

## 12. Theming

Reads surface, border and elevation semantics. Defines no component tokens.

## 13. Tokens consumed

`color.background.{surface,subtle}` · `color.border.{default,subtle,interactive,focus}` ·
`elevation.surface.{flat,resting,raised}` · `radius.lg` ·
`space.inset.{md,lg}` · `border.width.{interactive,focus}`

## 14. Examples

```html
<article class="ds-card ds-card--linked">
  <div class="ds-card__header">
    <h2 class="ds-heading" data-ds-level="5">
      <a class="ds-link ds-link--standalone" href="/templates/welcome">Welcome Letter</a>
    </h2>
  </div>
  <div class="ds-card__body">…</div>
</article>
```

## 15. Do

- Put cards in a list when they are a list.
- Use `linked` with a real anchor for whole-card navigation.
- Keep one primary action per card.
- Use `subtle` + `flat` for empty states and "create new" affordances.

## 16. Don't

| Don't | Instead |
|---|---|
| `<div onclick>` around a card | `linked` with a real `<a>` |
| A hover effect on a static card | Reserve hover for `linked` |
| Choose a heading tag for its size | `Heading` with `data-ds-level` |
| Nest a card in a card | Use `Box`, or rethink the hierarchy |
| Truncate the card's only description | Let it wrap |

## Implementation notes

- **Hardcoded values:** none.
- `:has()` drives the linked focus ring. In a browser without support the ring
  falls back to the anchor's own — degraded, not broken.
