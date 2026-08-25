# IconButton

Status: **Stable (CSS + spec)** · Tier: 1 · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

## 1. Purpose

An action with no visible label, for toolbars, table rows and dense UI where a
labelled Button would not fit.

Use it only when the icon's meaning is unambiguous **and** the action is
repeated enough that users learn it. A one-off destructive action deserves a
labelled Button. When in doubt, use Button — an unlabelled control that people
have to guess at is a usability cost paid on every use.

## 2. Anatomy

```html
<button class="ds-button ds-icon-button ds-button--secondary ds-button--md"
        type="button" aria-label="Edit template">
  <svg class="ds-icon" data-ds-size="md" viewBox="0 0 24 24" aria-hidden="true" focusable="false">…</svg>
</button>
```

Square. Shares `.ds-button` entirely, so an IconButton and a Button of the same
size line up in a toolbar without either being adjusted.

## 3. Variants

Same as Button: `primary` `secondary` `tertiary` `danger`. `tertiary` is the
common choice in toolbars, where a filled control per action would be noise.

## 4. Sizes

`sm` 32px · `md` 40px (default) · `lg` 48px — from `control.height.*`, identical
to Button.

## 5. States

Same as Button: `default` `hover` `focus-visible` `active` `disabled` `loading`.

## 6. Properties

Button's, minus `fullWidth` (a full-width square control is meaningless), plus:

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `label` | `string` | — | **Yes** | The accessible name. There is no visible label to fall back on |

## 7. Events

`click`, as Button.

## 8. Slots / content

Exactly one `Icon`. Not optional, not two.

## 9. Keyboard behaviour

Identical to Button: `Tab`, `Enter`, `Space`.

## 10. Accessibility

- **`label` is required and enforced.** An icon-only control without an
  accessible name is unusable with a screen reader, and it is the single most
  common accessibility defect in this component across the industry. The React,
  Angular and Vue adapters make it a required prop; in plain HTML the missing
  `aria-label` is an axe failure.
- The SVG is always `aria-hidden="true"`. The name lives on the **control**.
- **Target size.** `md` and `lg` clear 40/48px outright. `sm` is 32×32 visually,
  which passes SC 2.5.8's 24×24 minimum but not the 44×44 the system prefers for
  a standalone action — so it carries a transparent pseudo-element that extends
  the *hit area* to 44×44 without changing its visual size or the layout.
  Verified in a browser test, not assumed.
- A tooltip is strongly recommended but is **not** a substitute for the
  accessible name: tooltips do not appear for touch or screen-reader users.

## 11. Responsive behaviour

Fixed square; never shrinks. Toolbars wrap rather than compress, because a
compressed control breaches target size.

## 12. Theming

Inherits Button's entirely. Defines nothing of its own.

## 13. Tokens consumed

`control.height.{sm,md,lg}` · `radius.md` · `size.icon.*` · everything Button
consumes.

## 14. Examples

```html
<button class="ds-button ds-icon-button ds-button--tertiary ds-button--md" type="button" aria-label="More options">
  <svg class="ds-icon" aria-hidden="true" focusable="false">…</svg>
</button>
```

```tsx
<IconButton variant="tertiary" size="md" label="More options" icon={<MoreIcon />} />
```

## 15. Do

- Give every one a `label` that names the **action**: "Delete template", not "Trash".
- Pair with a tooltip for discoverability.
- Use `tertiary` in toolbars.
- Group related icon buttons in an `Inline` with a `Divider` between groups.

## 16. Don't

| Don't | Instead |
|---|---|
| Ship without a `label` | It is required; there is no visible fallback |
| Use an ambiguous icon | Use a labelled Button |
| Put the name on the `<svg>` | Put it on the control |
| Rely on the tooltip as the name | Tooltips do not exist for touch or screen readers |
| Use `sm` for the primary action on a touch surface | Use `md` or `lg` |

## Implementation notes

- **Hardcoded values:** the 44×44 hit-area minimum, justified inline — it is a
  WCAG figure, not a value on the spacing scale.
- The hit area keys off `.ds-icon-button.ds-button--sm`, deliberately reusing
  Button's size modifier. An earlier draft used a separate `--sm` modifier, so
  an author following Button's convention silently lost the hit area.
