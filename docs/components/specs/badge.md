# Badge and Tag

Status: **Stable (CSS + spec)** · Tier: 1 · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

Specified together because they share an implementation and differ only in
intent. They are not interchangeable.

| | Badge | Tag |
|---|---|---|
| Means | Read-only **status** of something else | A **label** applied to something |
| Interactive | Never | May be removable |
| Shape | Pill | Slightly rounded |
| Example | "Published", "3 fields" | "recipient", "urgent" |

## 1. Purpose

**Badge** annotates an item with its state or a count. **Tag** shows a label
that a user applied and may remove.

If it is clickable and filters something, it is neither — that is a future
`Chip`, and it needs its own spec because selectable state changes the
accessibility contract entirely.

## 2. Anatomy

```html
<span class="ds-badge ds-badge--success">
  <svg class="ds-icon" data-ds-size="sm" aria-hidden="true">…</svg>
  Published
</span>

<span class="ds-tag">
  recipient
  <button class="ds-tag__remove" type="button" aria-label="Remove recipient">
    <svg class="ds-icon" data-ds-size="sm" aria-hidden="true">…</svg>
  </button>
</span>
```

## 3. Variants

Badge: `neutral` (default) `success` `warning` `error` `info` `brand`.
Tag has no variants — a tag's meaning is its text, not its colour.

## 4. Sizes

One size. A badge that needed a size scale would be competing with the type
scale it sits beside.

## 5. States

Badge: `default` only. It is not interactive, so it has no hover, focus or
active state — and giving it one would suggest it could be clicked.

Tag: `default`, plus `hover` and `focus-visible` **on its remove button only**.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `variant` | `"neutral" \| "success" \| "warning" \| "error" \| "info" \| "brand"` | `"neutral"` | No | Badge only |
| `icon` | node | — | No | Strongly recommended for status variants |
| `onRemove` | handler | — | No | Tag only. Renders the remove button |
| `removeLabel` | `string` | `"Remove {text}"` | No | Tag only |

## 7. Events

Badge: none. Tag: `remove`, from the remove button.

## 8. Slots / content

One or two words. A badge holding a sentence is a `Text` with a colour, or an
`Alert`.

## 9. Keyboard behaviour

Badge: not focusable, not in the tab order — it is not interactive.

Tag: the tag itself is not focusable; its **remove button** is, and takes
`Enter` / `Space`.

## 10. Accessibility

- **Never colour alone.** Every status Badge carries text, and the status
  variants pair it with an icon. A badge whose only content is a colour is a
  bug, not a variant. This is why `success` is an outlined badge with a tick and
  the word "Published", not a green dot.
- **Status variants use an outline**, not a filled background: it lets the text
  keep the verified feedback colour (5.68:1–7.55:1) rather than needing an
  inverse pairing per variant, and the border supplies the 3:1 boundary.
- A badge that reports a **live-changing** count belongs inside an
  `aria-live="polite"` region owned by the surrounding component. The badge does
  not create one itself — an always-live badge announces on every re-render.
- The Tag's remove control is a real `<button>` with its own name, never a click
  handler on the tag. A tag removable by clicking anywhere gives no way to tell
  "select" from "delete", and no keyboard route to either.
- The remove button is 24×24 at minimum, meeting SC 2.5.8.

## 11. Responsive behaviour

Never wraps internally (`white-space: nowrap`) — a two-line badge reads as two
badges. Groups of tags wrap in an `Inline`.

## 12. Theming

Reads feedback and action semantics. Defines no component tokens.

## 13. Tokens consumed

`color.feedback.{success,warning,error,info}.{text,icon}` ·
`color.background.{subtle,surface}` · `color.text.{secondary,primary}` ·
`color.action.primary.{background.default,text}` · `color.border.default` ·
`radius.{full,sm}` · `space.{1,2}` · `typography.caption.*` · `font.weight.500`

## 14. Examples

```html
<span class="ds-badge ds-badge--warning">
  <svg class="ds-icon" data-ds-size="sm" aria-hidden="true">…</svg>Needs review
</span>
```

```tsx
<Badge variant="warning" icon={<WarnIcon />}>Needs review</Badge>
<Tag onRemove={() => remove("recipient")}>recipient</Tag>
```

## 15. Do

- Pair status colour with an icon and a word.
- Keep to one or two words.
- Use `neutral` unless the status genuinely carries urgency.
- Give the remove button a name that includes the tag: "Remove recipient".

## 16. Don't

| Don't | Instead |
|---|---|
| A colour-only dot | Add text; use an icon as well |
| A clickable Badge | Use a Button, or spec a Chip |
| A sentence in a badge | Use `Text` or an `Alert` |
| Remove-on-click-anywhere | Give the remove control its own button |
| A badge per row in a table for the same status | Show it once in a column header |

## Implementation notes

- **Hardcoded values:** none.
- Badge and Tag share one CSS rule set and diverge on tokens, so a change to
  shape or spacing cannot drift between them.
