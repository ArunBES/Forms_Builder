# Layout & Content Primitives

Status: **Shipped** (Phase 2) — `@ds/styles`, `ds.components` and `ds.utilities` layers.
Related: [Component strategy](../../COMPONENT_STRATEGY.md) · [Responsive](../design/RESPONSIVE.md)

Twelve primitives, documented together rather than as twelve separate
specifications. They have no variants, no states and no events; the
[contract template](CONTRACT_TEMPLATE.md) would be mostly "not applicable" for
each. Components get full specs; primitives get this.

## Two rules that apply to all of them

**No primitive sets its own outer margin.** Spacing between siblings belongs to
the parent (`Stack`, `Inline`, `Grid`). A primitive that carried its own margin
could not be composed — and this is asserted by a test, not just stated here.

**Values come from the scale, or they do nothing.** Configuration is by
`data-ds-*` attribute, and the accepted values are enumerated in CSS. So
`data-ds-gap="4"` works and `data-ds-gap="17px"` has no effect. The enumeration
*is* the enforcement of "token values only".

Two vocabularies are accepted for spacing. Reach for the first:

| Form | Values | Use |
|---|---|---|
| Semantic intent | `sm` `md` `lg` | The everyday choice. Follows a future density change automatically |
| Numeric scale | `0` `1` `2` `3` `4` `6` `8` `10` `12` `16` `20` | When a layout genuinely needs a specific step |

## Layout

### Box — `.ds-box`

The single styling escape hatch: padding, surface, border, radius, elevation.

| Attribute | Values |
|---|---|
| `data-ds-pad` | `none` `sm` `md` `lg`, or a numeric step. Default `md` |
| `data-ds-surface` | `canvas` `surface` `raised` `subtle` `inverse` |
| `data-ds-border` | `subtle` `default` |
| `data-ds-radius` | `none` `sm` `md` `lg` `xl` |
| `data-ds-elevation` | `0`–`4` |

`inverse` sets its text colour along with its background — a themed background
under unthemed text is a contrast failure waiting to happen.

Deliberately *not* a prop-per-CSS-property API. If a layout needs more than
this, it needs a component, not a bigger Box.

### Stack — `.ds-stack`

Vertical rhythm. The most common layout, so it gets the shortest name.

`data-ds-gap`: `sm` `md` `lg` (mapped to `space.stack.*`) or a numeric step. Default `md`.
`data-ds-align`: `start` `center` `end` `stretch`.

### Inline — `.ds-inline`

Horizontal flow. **Wraps by default** — a row that shrinks its children below
the 24×24 minimum target size fails SC 2.5.8, so items wrap rather than squeeze.
`data-ds-nowrap` opts out where the author has checked.

`data-ds-gap`: `sm` `md` `lg` (mapped to `space.inline.*`) or numeric.
`data-ds-align`: `start` `center` `end` `baseline`. `data-ds-justify`: `start` `center` `end` `between`.

### Grid — `.ds-grid`

Reflows **continuously** by default (`auto-fit` + `minmax`): no media query, no
container query, and a quarter of the test cases.

`data-ds-columns="2|3|4"` gives a fixed count that collapses using a **container
query** — so the same grid is correct in a sidebar, a main column and a dialog.
Column minimum comes from the `grid.column.min` component token.

### Container — `.ds-container`

Page shell: a maximum measure plus responsive gutters.

`data-ds-size`: `prose` (~70 characters, the readable measure for body copy)
`sm` `md` `lg` `xl` `full`. Widths come from the `container.max.*` component
tokens.

### Spacer — `.ds-spacer`

Flexible by default — pushes siblings apart inside a Stack or Inline. A fixed
size (`data-ds-size`) exists for the rare case where one gap differs from the
container's rhythm. Never a hit target, never announced.

### Divider — `.ds-divider`

Listed as both a primitive and a Tier 1 component; it is one implementation.
On an `<hr>` it is semantic and announced as a separator. On any other element
it is decorative and the author must add `aria-hidden="true"`.

`data-ds-orientation="vertical"`, `data-ds-emphasis="strong"`.

## Content

### Text — `.ds-text`

Carries a type role onto any element.

`data-ds-variant`: `body-lg` `body-md` `body-sm` `label` `caption` `code`.
`data-ds-color`: `primary` `secondary` `disabled` `inverse` `link` `success` `warning` `error` `info`.
`data-ds-weight`, `data-ds-align`, `data-ds-truncate="1|2|3"`.

Colour is named by **role**. There is deliberately no `muted` or `grey` — an
appearance-based name stops being true in another theme, the same rule the token
naming grammar enforces.

Truncation is always to a line count, never a character count, and the full text
stays in the DOM so a screen reader still reads all of it.

### Heading — `.ds-heading`

`data-ds-level`: `display` `1`–`6`.

**`data-ds-level` sets the appearance; the element sets the semantics.** So an
`<h2>` can look like a level-5 heading without breaking the document outline —
which is what a screen-reader user navigating by heading depends on. Choosing a
heading tag for its size is one of the most common accessibility regressions a
design system can cause; separating the two is how this one prevents it.

### Icon — `.ds-icon`

`data-ds-size`: `sm` `md` `lg` `xl`. `data-ds-fill` for filled artwork.

Uses `currentcolor`, so the icon inherits text colour and is correct in every
theme with no colour tokens of its own — and no way to fall out of sync with
one. Aligned to cap height rather than baseline, so an icon beside a label looks
centred instead of sunk.

Decorative icons need `aria-hidden="true"`; a meaningful icon's accessible name
goes on the **control**, not the SVG. See [Iconography](../design/ICONOGRAPHY.md).

## Utilities

These live in `ds.utilities`, above `ds.components`, so they beat a component
style — which is what makes them useful.

### VisuallyHidden — `.ds-visually-hidden`

Available to assistive technology, invisible on screen. Uses the clip-rect
technique rather than `display: none` or `visibility: hidden`, both of which
remove the content from the accessibility tree entirely.

`.ds-visually-hidden--focusable` becomes fully visible on focus — the skip-link
pattern. Focus that lands somewhere the user cannot see fails SC 2.4.11.

### FocusRing — `.ds-focus-ring`

The same indicator the base layer applies to `:focus-visible`, as a class, for a
composite widget whose focus lives on a child but should be drawn around the
wrapper. Suppresses the inner element's own ring so the two do not stack.

## Internal custom properties

Primitives use `--ds-_name` internally (the reserved private prefix from the
[naming grammar](../tokens/NAMING.md)) — `--ds-_gap`, `--ds-_pad`,
`--ds-_container-max`. These are **not public API** and may change in any
release. Public tokens never carry the underscore.
