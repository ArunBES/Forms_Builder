# Button

Status: **Proposed** — exemplar specification written during Phase 0 to validate
the [contract template](../CONTRACT_TEMPLATE.md). Not implemented.
Tier: 1 · Owner: Design System Core · Spec version: 0.1.0 · Last reviewed: 2026-08-25

> **Why this spec exists now.** A template is untested until something is written
> with it. Drafting Button surfaced three decisions that would otherwise have
> been made ad hoc during implementation: the `loading` announcement, the
> width-jump problem, and the disabled-vs-`aria-disabled` question. That is the
> template earning its place.

## 1. Purpose

Triggers an action. **Not** for navigation — navigating to a URL is a `Link`,
even when it looks like a button. The distinction is not cosmetic: it determines
the element, the keyboard contract, and whether the browser's own affordances
(open in new tab, copy address, middle-click) work at all.

Use `Button` for: submit, save, delete, open a dialog, run an operation.
Use `Link` for: go to a page, jump to an anchor, download a file.
Use `IconButton` for: an action with no visible label.

## 2. Anatomy

```text
┌──────────────────────────────────────────┐
│  [leading icon]   Label   [trailing icon] │   ← ds-button
└──────────────────────────────────────────┘
     └ optional      └ required   └ optional
```

Required DOM — every adapter renders exactly this:

```html
<button class="ds-button ds-button--primary ds-button--md" type="button">
  <svg class="ds-icon ds-button__icon" aria-hidden="true" focusable="false">…</svg>
  <span class="ds-button__label">Save form</span>
</button>
```

| Part | Class | Required |
|---|---|---|
| Root | `.ds-button` | Yes — always a real `<button>` |
| Label | `.ds-button__label` | Yes |
| Icon | `.ds-button__icon` | No |
| Spinner | `.ds-button__spinner` | Only while `loading` |

## 3. Variants

| Variant | Intent | Guidance |
|---|---|---|
| `primary` | The one main action | **At most one per view.** Two primaries means neither is primary |
| `secondary` | Alternative actions | The common default in dense UI |
| `tertiary` | Low-emphasis, in-context | Text-like; still meets target size |
| `danger` | Destructive, irreversible | Pair with a confirmation for irreversible actions |

Variants name intent, not appearance — `danger`, never `red`. In a high-contrast
theme `danger` may not be red at all.

## 4. Sizes

| Size | Height | Inline padding | Type | Icon | Target size |
|---|---|---|---|---|---|
| `sm` | `button.height.sm` (32px) | `space.3` (12px) | `font.size.200` | 16px | ✓ ≥ 24px |
| `md` **(default)** | `button.height.md` (40px) | `space.4` (16px) | `font.size.300` | 20px | ✓ ≥ 24px |
| `lg` | `button.height.lg` (48px) | `space.6` (24px) | `font.size.300` | 20px | ✓ ≥ 44px |

`button.height.md` equals `input.height.md` by definition — a button beside an
input in a form row must align, and that relationship is expressed as a token so
it cannot drift.

## 5. States

| State | Trigger | Visual | Accessibility consequence |
|---|---|---|---|
| `default` | — | `action.<variant>.background` | — |
| `hover` | Pointer over | `…background.hover` | Never the only way to discover an action |
| `focus-visible` | Keyboard focus | 2px `border.focus` ring, 2px offset | Never suppressed; ≥ 3:1 vs both button and page |
| `active` | Pressed | `…background.active` | — |
| `disabled` | `disabled` prop | Reduced contrast, `cursor: not-allowed` | Removed from tab order; a reason must be available nearby |
| `loading` | `loading` prop | Spinner replaces leading icon; label retained | `aria-busy="true"`; click suppressed; **not** `disabled` |

Not applicable: `selected` (use a toggle or `Tag`), `readonly` (meaningless for
an action), `expanded` (that is a `Dropdown`/`Menu` trigger — a different
component), `error`/`success` (a button reports neither; the surrounding form does).

### Three decisions this spec settles

**Loading does not set `disabled`.** A control that becomes `disabled` while
focused loses focus, dropping the user to `<body>` — mid-action, with no
announcement. Instead: `aria-busy="true"`, activation suppressed in the handler,
focus retained. The user stays where they were.

**The label stays visible while loading.** Replacing "Save form" with a spinner
removes the only text that says what is happening, and it changes the button's
width, which shifts the layout under the user's pointer. The spinner replaces
the *icon slot*; when there is no icon, the spinner is inserted and the button's
minimum width is held at its pre-loading width.

**`disabled` over `aria-disabled` for buttons.** `aria-disabled` keeps a control
focusable and discoverable, which is the right trade for form submits that must
explain *why* they are unavailable. For a general-purpose button it produces a
control that takes focus and does nothing — a worse experience than being
skipped. Forms that need the discoverable variant get it in the form pattern,
not in the base component.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "danger"` | `"secondary"` | No | Intent |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | No | Size |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | No | Native type. Defaults to `button` so a button in a form does not submit by accident |
| `disabled` | `boolean` | `false` | No | Unavailable; removed from tab order |
| `loading` | `boolean` | `false` | No | In progress; announces via `aria-busy` |
| `fullWidth` | `boolean` | `false` | No | Fills its container — the one layout-ish prop, justified because mobile forms need it and the alternative is consumers overriding our CSS |

Deliberately **not** props: `color`, `icon`, `iconPosition`, `rounded`,
`elevation`, `margin`. Icons are children (composition over configuration);
colour is a function of `variant`; margin belongs to the parent layout.

Unknown attributes pass through to the root `<button>`, so consumers can add
`id`, `data-*`, `aria-*`, `form`, `name` without an API change.

## 7. Events

| Event | Payload | When |
|---|---|---|
| `click` | Native event | Activated by pointer, `Enter` or `Space`. **Not** emitted when `disabled` or `loading` |

Native event names, identical in every framework: `onClick` (React),
`(click)` (Angular), `@click` (Vue).

## 8. Slots / content

Default slot: the label. Optional leading/trailing icons as children.

- Label text is required, even for icon-led buttons. An icon-only action is
  `IconButton`, which requires an accessible name.
- **Verb-first, sentence case:** "Save form", not "Form saving" or "SAVE FORM".
- Two or three words. A button label that needs a sentence is a link to a page
  that needs one.
- Labels do not truncate. If it does not fit, the label is too long — truncating
  an action label hides what the action does.

## 9. Keyboard behaviour

| Key | Action |
|---|---|
| `Tab` / `Shift+Tab` | Move focus to/from the button |
| `Enter` | Activate |
| `Space` | Activate on key-up (native `<button>` behaviour) |

All of this is free from using a real `<button>`. That is the entire argument
for point 10.

## 10. Accessibility

- **Element:** native `<button>`. Never a `<div>` with a click handler — that
  would require reimplementing focusability, `Enter`/`Space`, the `button` role,
  disabled semantics and form participation, and would get at least one wrong.
- **Role:** implicit `button`. No `role` attribute.
- **Accessible name:** from the label text. `aria-label` only when there is no
  visible label — and then the component is `IconButton`.
- **ARIA used:** `aria-busy` while loading. Nothing else. Native HTML covers the
  rest, which is exactly the standard the system holds ARIA to.
- **Contrast:** verified — primary label on fill 6.20:1 light / 6.87:1 dark;
  fill vs canvas 5.78:1 / 6.87:1; focus ring 4.44:1 / 5.20:1 vs surface. All
  above target. See [palette verification](../../design/palette-verification.js).
- **Target size:** ≥ 32px at every size, exceeding SC 2.5.8's 24px; `lg`
  reaches the preferred 44px.
- **Focus visibility:** shared `FocusRing`, 2px with 2px offset so it reads on
  both filled and tertiary buttons. Never removed. Must remain unobscured by
  sticky UI (SC 2.4.11).
- **Reduced motion:** background transitions collapse to 0ms via motion tokens;
  the loading spinner keeps rotating (it conveys ongoing status, and stopping it
  would remove information) but its animation is `linear` and non-essential to
  understanding, since `aria-busy` carries the meaning.

### Checklist

```text
[ ] Native <button>; no ARIA beyond aria-busy
[ ] Accessible name from visible label
[ ] Enter and Space activate
[ ] Focus ring visible, 2px, ≥3:1, never suppressed
[ ] Contrast verified in light, dark and forced-colors
[ ] Target size ≥ 24x24 at every size
[ ] Loading announced via aria-busy, focus retained
[ ] Disabled state has a reason available nearby
[ ] No meaning carried by colour alone
[ ] Reduced motion honoured
[ ] Verified with a screen reader
[ ] Works at 200% zoom and 320px width
```

## 11. Responsive behaviour

Intrinsically sized to its content; no container query needed. At 320px,
`fullWidth` is the recommended pattern for form actions. Button groups wrap
rather than shrink — a shrunken button breaches target size, and target size is
non-negotiable (SC 2.5.8). Label wrapping is disabled; the button grows instead.

## 12. Theming

Reads semantic tokens, so a theme changes its appearance with no component
change. Component tokens are limited to the three heights and the radius —
the heights because they must equal `input.height.*`, the radius because a brand
theme may legitimately want pill buttons without pill-shaped cards.

## 13. Tokens consumed

```text
color.action.<variant>.background          color.action.<variant>.background.hover
color.action.<variant>.background.active   color.action.<variant>.text
color.border.focus                         color.text.disabled
button.height.{sm,md,lg}                   button.radius
space.{2,3,4,6}                            font.size.{200,300}
font.weight.500                            border.width.focus
duration.state                             easing.standard
```

No raw values. No primitives.

## 14. Examples

```html
<!-- HTML — no JavaScript, no framework -->
<button class="ds-button ds-button--primary ds-button--md" type="submit">
  <span class="ds-button__label">Save form</span>
</button>
```

```tsx
<Button variant="primary" size="md" type="submit" loading={saving}>Save form</Button>
```

```html
<ds-button variant="primary" size="md" type="submit" [loading]="saving">Save form</ds-button>
```

```vue
<DsButton variant="primary" size="md" type="submit" :loading="saving">Save form</DsButton>
```

Four consumers, one DOM output, one stylesheet, one accessibility tree.

## 15. Do

- One `primary` per view.
- Verb-first labels that name the outcome: "Delete form", not "OK".
- `danger` for destructive actions, with confirmation when irreversible.
- `loading` for async work, so the user knows it started.
- `fullWidth` for form actions on narrow viewports.

## 16. Don't

| Don't | Instead |
|---|---|
| Use a button to navigate | Use `Link` — the browser's navigation affordances depend on it |
| Two primary buttons in a view | One primary, the rest secondary |
| Rely on colour alone to mark destructive | `danger` variant **and** an explicit verb ("Delete") |
| Disable a button with no explanation | Keep it enabled and validate on submit, or state the reason nearby |
| Put a sentence in a label | Two or three words; explanation goes above the button |
| Override colours with custom CSS | Add a variant through governance, or use a theme |
| Set margin on a button | Use `Stack` or `Inline` in the parent |

## Implementation notes

- **Hardcoded values:** none. If one becomes necessary it must be justified here.
- `min-width` is held during `loading` to prevent the width jump described in §5.
- Verify in `forced-colors` mode: the focus ring must survive, and
  `ButtonText`/`ButtonFace` system colours must be respected.
- `type="button"` default is deliberate: HTML's default is `submit`, which makes
  any button inside a form submit it unexpectedly. This is a documented, knowing
  divergence from the platform default in favour of predictability (Principle 2).
