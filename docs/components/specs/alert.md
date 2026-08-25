# Alert

Status: **Stable (CSS + spec)** · Tier: 4 (shipped early) · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

## 1. Purpose

An in-page message about the state of something on the page: a validation
summary, a warning about consequences, a confirmation.

Three components look similar and are not interchangeable:

| | Alert | Toast | Dialog |
|---|---|---|---|
| Placement | In the page flow | Floats over the page | Interrupts, modal |
| Lifetime | Until the condition clears | Seconds | Until dismissed |
| Use for | State the user needs while working | Confirmation of a completed action | A decision that must be made now |

If the user must act on it before continuing, it is a Dialog. If it can be
missed with no consequence, it is a Toast.

## 2. Anatomy

```html
<div class="ds-alert ds-alert--warning" role="alert">
  <svg class="ds-icon ds-alert__icon" aria-hidden="true">…</svg>
  <div class="ds-alert__content">
    <p class="ds-alert__title">Two placeholders are unmapped</p>
    <p class="ds-alert__body">…</p>
  </div>
  <button class="ds-alert__dismiss" aria-label="Dismiss warning">…</button>
</div>
```

## 3. Variants

`info` · `success` · `warning` · `error`, plus a neutral default.

Each has a tinted surface, an accent border and an icon. The tint is the
*third* signal, after the icon and the words.

## 4. Sizes

One size. An alert that mattered less would be body text.

## 5. States

`default` only. The dismiss button has its own hover and focus states.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `variant` | `"info" \| "success" \| "warning" \| "error"` | neutral | No | |
| `title` | `string` | — | No | Bold first line |
| `onDismiss` | handler | — | No | Renders the dismiss button |
| `live` | `"assertive" \| "polite" \| "off"` | see §10 | No | Overrides the announcement urgency |

## 7. Events

`dismiss`.

## 8. Slots / content

Title, body, and optionally an action row. Keep it to what the user must know
and what to do next — an alert that needs three paragraphs is a page.

## 9. Keyboard behaviour

The alert is not focusable. Its dismiss button and any inner actions are, in
document order.

## 10. Accessibility

**Getting the live region right is the whole job**, and the default depends on
the variant:

| Variant | Role | Because |
|---|---|---|
| `error`, `warning` | `role="alert"` (assertive) | Interrupts, because the user is about to lose work or make a mistake |
| `success`, `info` | `role="status"` (polite) | Waits for a pause; interrupting for good news is rude |

Rules:

- **Only put `role` on an alert that appears dynamically.** An alert present on
  page load is read in document order anyway; an assertive region there
  interrupts the page's own introduction.
- The container must exist in the DOM *before* the message is inserted, or the
  insertion is not announced. This is the single most common live-region bug.
- **Never colour alone.** Every variant pairs a tinted surface with an icon and
  words. Removing the colour must lose no information.
- Contrast is gated in both themes: feedback text on its tinted surface
  (5.34:1–6.5:1) and the accent icon/border on the same surface (≥ 3:1).
- The dismiss button needs a name that says what it dismisses — "Dismiss
  warning", not "Close".
- **Error alerts that summarise form validation** must link to the offending
  fields, and focus should move to the summary on submit.

## 11. Responsive behaviour

Three-column grid — icon, content, dismiss — that keeps the icon aligned with
the first line of text at any width. Content wraps; nothing truncates.

## 12. Theming

Reads `color.feedback.*.{surface,icon,text}`. A theme changes an alert's whole
appearance without touching this component.

## 13. Tokens consumed

`color.feedback.{success,warning,error,info}.{surface,icon,text}` ·
`color.background.subtle` · `color.border.default` · `color.text.{primary,secondary}` ·
`radius.md` · `space.{inset.md,inline.md,stack.sm}` · `typography.{label,body-sm}.*` ·
`font.weight.600` · `border.width.interactive`

## 14. Examples

```html
<div class="ds-alert ds-alert--error" role="alert">
  <svg class="ds-icon ds-alert__icon" aria-hidden="true">…</svg>
  <div class="ds-alert__content">
    <p class="ds-alert__title">Could not publish</p>
    <p class="ds-alert__body">The template name is required before publishing.</p>
  </div>
</div>
```

## 15. Do

- Say what happened and what to do next.
- Use `role="alert"` only for errors and warnings that appear dynamically.
- Render the container before inserting the message.
- Name the dismiss button after what it dismisses.

## 16. Don't

| Don't | Instead |
|---|---|
| `role="alert"` on a static page-load alert | No role; it is read in order |
| An alert to confirm a routine save | A Toast |
| An alert for a required decision | A Dialog |
| Colour with no icon | Always pair them |
| "An error occurred" | Say which error, and what to do |

## Implementation notes

- **Hardcoded value:** `margin-block-start: 0.125em` on the icon, justified
  inline — optical alignment to the cap height of the adjacent line.
- The feedback surface tokens were added in Phase 3 for this component. The
  contrast gate immediately caught `warning.icon` at 2.92:1 against its own
  tinted surface, so the light-theme token moved from `amber.500` to
  `amber.600` — amber is the hardest hue to darken while keeping saturation.
