# Navigation and Breadcrumb

Status: **Stable (CSS + spec)** · Tier: 3 (shipped early) · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

Specified together: both are a `<nav>` wrapping a list of links, and both stand
or fall on the same accessibility decision.

## 1. Purpose

**Navigation** moves between the main areas of an application — horizontally in
an app bar, vertically in a sidebar. **Breadcrumb** shows where the current page
sits in a hierarchy and lets the user climb it.

A Breadcrumb is only honest when the hierarchy is real. If pages can be reached
from several places, a breadcrumb that claims one path is a lie; use Navigation.

## 2. Anatomy

```html
<header class="ds-appbar ds-appbar--sticky">
  <a class="ds-appbar__brand" href="/">…</a>
  <nav class="ds-nav ds-nav--horizontal" aria-label="Main">
    <ul class="ds-nav__list">
      <li><a class="ds-nav__link" href="/forms" aria-current="page">Forms</a></li>
    </ul>
  </nav>
</header>

<nav class="ds-breadcrumb" aria-label="Breadcrumb">
  <ol class="ds-breadcrumb__list">
    <li class="ds-breadcrumb__item"><a class="ds-link ds-link--standalone" href="/forms">Forms</a></li>
    <li class="ds-breadcrumb__item" aria-current="page">Welcome Letter</li>
  </ol>
</nav>
```

Navigation uses `<ul>` (order is not meaningful). Breadcrumb uses `<ol>` (it is).

## 3. Variants

Navigation: `horizontal` (app bar) · `vertical` (sidebar).
AppBar: `sticky`.
Breadcrumb: none.

## 4. Sizes

One size. Nav links are `control.height.sm` tall, so they meet the 24×24 target
minimum at every breakpoint while staying compact enough for an app bar.

## 5. States

`default` `hover` `focus-visible` `current`.

Not applicable: `disabled` — a navigation item the user cannot use should not be
rendered as a link. `active`/pressed — navigation is not a button.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `label` | `string` | — | **Yes** | Names the landmark. See §10 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | No | Navigation only |
| `current` | `boolean` | `false` | No | Per item. Emits `aria-current="page"` |
| `sticky` | `boolean` | `false` | No | AppBar only |

## 7. Events

None beyond the links' own navigation.

## 8. Slots / content

Link text, optionally with a leading icon. Breadcrumb's last item is the current
page and is **text, not a link** — a link to the page you are on is a dead end.

## 9. Keyboard behaviour

| Key | Action |
|---|---|
| `Tab` | Move through the links in document order |
| `Enter` | Follow |

Deliberately **no arrow-key roving tabindex.** The APG offers it for menubars,
but application navigation made of plain links is better left as plain links:
users expect Tab to move through them, and a roving tabindex makes the whole nav
one tab stop, which surprises people and breaks find-in-page workflows. A `Menu`
is a different component with different expectations.

## 10. Accessibility

**Two decisions carry this component.**

**`aria-current="page"` is the styling hook, not a class.** The attribute is both
the accessible signal and the CSS selector, so they cannot drift apart. A nav
item that merely *looks* current — a class with no attribute — is completely
invisible to a screen reader, and it is the most common defect in hand-built
navigation.

**Every `<nav>` needs a label.** A page with a main nav, a sidebar nav and a
breadcrumb exposes three identical "navigation" landmarks otherwise, and
landmark navigation becomes useless. `aria-label="Main"`, `"Settings"`,
`"Breadcrumb"` — and never the word "navigation" in the label, since the role
already says it.

Also:

- **Never colour alone** for the current item: it carries weight, a background,
  and a marker bar or underline as well.
- The breadcrumb separator is CSS generated content and `aria-hidden`, so a
  screen reader reads "Forms, Welcome Letter", not "Forms slash Welcome Letter".
- A sticky app bar must not obscure a focused element (SC 2.4.11). The base
  layer's `scroll-margin-block-start` on headings covers anchors.
- A skip link must precede the nav, so keyboard users can reach the content
  without tabbing through every item.

## 11. Responsive behaviour

Horizontal nav wraps rather than scrolling or shrinking — a compressed link
breaches target size. Below the `md` breakpoint an application would normally
collapse the nav behind a disclosure; that needs `Menu`/`Drawer` from `@ds/core`
and is not part of this CSS-only component.

## 12. Theming

Reads text, background and action semantics. Defines no component tokens.

## 13. Tokens consumed

`color.text.{primary,secondary,disabled}` · `color.background.{surface,subtle}` ·
`color.border.subtle` · `color.action.primary.background.default` ·
`control.height.sm` · `radius.{md,full}` · `space.{1,3,inline.sm,inline.lg,inset.md}` ·
`typography.{body-sm,heading-6}.*` · `font.weight.{500,600,700}` ·
`border.width.{interactive,focus}` · `duration.state` · `easing.default`

## 14. Examples

See `packages/styles/examples/app-shell.html`.

## 15. Do

- Give every `<nav>` a unique `aria-label`.
- Mark the current page with `aria-current="page"`.
- Make the last breadcrumb item text, not a link.
- Put a skip link before the navigation.
- Use `<ul>` for nav, `<ol>` for breadcrumbs.

## 16. Don't

| Don't | Instead |
|---|---|
| A `.is-active` class with no `aria-current` | Use the attribute; it styles *and* announces |
| Two unlabelled `<nav>`s | Label each one |
| "Main navigation" as the label | "Main" — the role says navigation |
| Link the current breadcrumb item | Render it as text |
| Arrow-key navigation between nav links | Leave them as plain links |
| A breadcrumb where the hierarchy is not real | Use Navigation |

## Implementation notes

- **Hardcoded values:** none. The horizontal current-item underline is an inset
  `box-shadow` sized from `border.width.focus`, rather than a border, so marking
  an item does not change its height and shift the bar.
