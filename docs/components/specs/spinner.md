# Spinner

Status: **Stable (CSS + spec)** · Tier: 1 · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

## 1. Purpose

Reports that something is in progress and its duration is unknown.

If the duration *is* known, use `Progress` — a spinner that runs for eight
seconds tells the user nothing except that they should keep waiting. If the
thing being loaded has a shape (a list, a card, a table), prefer `Skeleton`,
which preserves layout and reads as faster.

**The motion is not the message.** A Spinner must always sit inside a live
region or accompany `aria-busy`, so the state is announced rather than only
seen.

## 2. Anatomy

```html
<div role="status">
  <span class="ds-spinner ds-spinner--md" aria-hidden="true"></span>
  <span class="ds-visually-hidden">Generating notices…</span>
</div>
```

A single element; the ring is a border with one side transparent.

## 3. Variants

None. A spinner that varied by colour would be conveying something with colour
alone.

## 4. Sizes

`sm` 16px · `md` 20px (default) · `lg` 24px · `xl` 32px — from `size.icon.*`,
because a spinner most often replaces an icon.

## 5. States

`default` only.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | No | |
| `label` | `string` | `"Loading"` | No | Announced text. Say what is loading |

## 7. Events

None.

## 8. Slots / content

None. Text belongs beside it, in the live region.

## 9. Keyboard behaviour

Not applicable — not interactive and not focusable.

## 10. Accessibility

- **Always paired with a live region.** `role="status"` (which is
  `aria-live="polite"`) around the spinner and its label. The spinner element
  itself is `aria-hidden="true"`; a rotating border has nothing to announce.
- **Say what is loading.** "Loading" is barely better than silence; "Generating
  notices…" tells the user what to expect.
- Inside a Button, the button's own `aria-busy="true"` carries the state and the
  spinner needs no live region of its own — two announcements for one event is
  worse than one.
- **Reduced motion is a deliberate exception.** The rotation survives
  `prefers-reduced-motion`, because a spinner that stops reads as a frozen UI
  rather than a calm one. This is defensible only because the meaning is never
  motion-only: the state is always also announced. It is implemented with its
  own `spinner.duration` component token rather than a motion token, which is
  precisely what keeps it out of the reduced-motion block — and means a consumer
  who must eliminate all motion overrides exactly one token.
- Rotation is smooth and continuous: no flashing, so SC 2.3.1 is not engaged.
- Colour comes from `currentcolor`, so it inherits verified text contrast
  wherever it is placed.

## 11. Responsive behaviour

Fixed size. Never scales with the viewport.

## 12. Theming

Inherits `currentcolor`; defines no colour of its own, so it is correct in every
theme with nothing to keep in sync.

## 13. Tokens consumed

`size.icon.{sm,md,lg,xl}` · `border.width.focus` · `radius.full` ·
`spinner.duration`

## 14. Examples

```html
<div role="status" class="ds-inline" data-ds-gap="md">
  <span class="ds-spinner ds-spinner--md" aria-hidden="true"></span>
  <span class="ds-text" data-ds-variant="body-sm">Generating notices…</span>
</div>
```

```tsx
<Spinner size="md" label="Generating notices" />
```

## 15. Do

- Wrap in `role="status"` with a specific label.
- Use `Skeleton` when the content has a known shape.
- Use `Progress` when the duration is known.
- Delay showing it by ~200ms for operations that are usually instant — a
  spinner that flashes in and out is worse than none.

## 16. Don't

| Don't | Instead |
|---|---|
| A spinner with no announcement | Wrap in `role="status"` |
| "Loading" as the label | Say what is loading |
| A full-page spinner for a partial update | Put it in the region that is changing |
| A spinner for a known-duration task | `Progress` |
| Its own live region inside a Button | The Button's `aria-busy` already says it |

## Implementation notes

- **Hardcoded value:** none in CSS. `spinner.duration = 800ms` is a component
  token, justified in the token source: a component-specific duration that must
  *not* participate in the reduced-motion collapse.
- Under reduced motion the *entrance* transition is removed; the rotation is not.
