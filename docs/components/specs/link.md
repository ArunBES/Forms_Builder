# Link

Status: **Stable (CSS + spec)** · Tier: 1 · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

## 1. Purpose

Navigates to a URL. **Not** for actions — running an operation is a Button, even
when it looks like a link.

This is not pedantry. The element decides whether the browser's own affordances
work at all: open in a new tab, copy the address, middle-click, "back". A
`<span>` with a click handler has none of them, and neither does a `<button>`
that navigates.

| Use | For |
|---|---|
| `Link` | Go to a page, jump to an anchor, download a file |
| `Button` | Submit, save, delete, open a dialog, run something |

## 2. Anatomy

```html
<a class="ds-link" href="/notices">View notices</a>
```

Optional trailing `.ds-link__icon` for external or download indicators.

## 3. Variants

| Variant | Intent |
|---|---|
| *(default)* | Inline within body copy. Underlined |
| `standalone` | Outside a paragraph — nav, card footer, toolbar. Not underlined at rest |
| `subtle` | Secondary navigation. Lower emphasis colour |

## 4. Sizes

None. A link inherits the type of its context, which is what keeps it looking
like part of the sentence it sits in.

## 5. States

`default` `hover` `focus-visible` `active` `visited`.

Not applicable: `disabled` — a disabled link is not a link. If a destination is
unavailable, render text, or a Button that explains why.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `href` | `string` | — | **Yes** | Without it, it is not a link |
| `variant` | `"default" \| "standalone" \| "subtle"` | `"default"` | No | |
| `external` | `boolean` | `false` | No | Adds the icon and a "(opens in a new tab)" hint |

## 7. Events

Native `click`. The component never calls `preventDefault` — that would remove
the navigation the element exists for.

## 8. Slots / content

Link text. **Must make sense out of context**, because screen-reader users list
links on their own: "View the 2024 report", never "click here" or "read more".

## 9. Keyboard behaviour

| Key | Action |
|---|---|
| `Enter` | Follow |

Free from using `<a href>`.

## 10. Accessibility

- **Always underlined inline.** An underline is the only link affordance that
  does not depend on colour perception; removing it inside body text leaves
  links distinguishable by colour alone (SC 1.4.1). `standalone` may drop it
  precisely because it is *not* surrounded by text it must be distinguished
  from — and it restores it on hover and focus.
- **Contrast:** `text.link` measures 6.20:1 light / 7.13:1 dark on a surface;
  5.29:1 / 5.13:1 on a subtle surface. Gated by the contrast validator.
- **New tabs:** opening one unannounced disorients screen-reader and
  screen-magnifier users. `external` adds both a visual icon and text for
  assistive technology.
- Never `target="_blank"` without `rel="noopener"`.
- The focus ring comes from the base layer and is never removed.

## 11. Responsive behaviour

Wraps with its text. Underlines skip descenders via `text-decoration-skip-ink`
(the browser default), which keeps it readable at small sizes.

## 12. Theming

Reads `color.text.link` and `color.text.secondary`. Defines no component tokens.

## 13. Tokens consumed

`color.text.link` · `color.text.secondary` · `color.text.primary` ·
`border.width.focus` · `radius.xs` · `duration.state` · `easing.default`

## 14. Examples

```html
<p class="ds-text">See the <a class="ds-link" href="/notices">notices index</a>.</p>
<a class="ds-link ds-link--standalone" href="/forms">All forms</a>
```

## 15. Do

- Write link text that stands alone.
- Use `standalone` outside prose.
- Announce new tabs.

## 16. Don't

| Don't | Instead |
|---|---|
| "Click here" / "Read more" | Name the destination |
| Remove the underline inline | Use `standalone` only outside prose |
| Use a Link to run an action | Use a Button |
| Disable a link | Render text, or a Button that explains |
| `target="_blank"` silently | Set `external` |

## Implementation notes

- **Hardcoded values:** `text-underline-offset: 0.15em`, justified inline —
  optical alignment relative to the glyph, not a value on any scale.
