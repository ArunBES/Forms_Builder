# Avatar

Status: **Stable (CSS + spec)** · Tier: 1 · Owner: Design System Core
Spec version: 1.0.0 · Last reviewed: 2026-08-25

## 1. Purpose

Represents a person or an organisation compactly — in a list row, a comment, an
assignee field.

An avatar is an **aid to recognition, never the only identification**. If a name
is not shown beside it, the avatar needs an accessible name of its own; if the
name is shown, the avatar is decorative and must not repeat it.

## 2. Anatomy

```html
<!-- With an image; the name is beside it, so the image is decorative -->
<span class="ds-avatar ds-avatar--md">
  <img class="ds-avatar__image" src="…" alt="">
</span>

<!-- Initials fallback -->
<span class="ds-avatar ds-avatar--md" aria-hidden="true">AR</span>

<!-- A stack -->
<span class="ds-avatar-group">…</span>
```

## 3. Variants

`circle` (default) · `square` — square for organisations and projects, circle
for people. The shape difference is the only signal that a row mixes the two.

## 4. Sizes

`sm` 24px · `md` 32px (default) · `lg` 40px · `xl` 64px, from `avatar.size.*`.

Avatar is sized independently of `control.height.*` on purpose: it sits beside
text, not in a form row, so tying it to control heights would couple two things
that have no reason to change together.

## 5. States

`default` only. An avatar is not interactive. If it opens a profile, wrap it in
a Link or Button — the wrapper carries the interaction, the focus ring and the
accessible name.

## 6. Properties

| Prop | Type | Default | Required | Description |
|---|---|---|---|---|
| `src` | `string` | — | No | Falls back to initials, then to a generic icon |
| `name` | `string` | — | No | Generates initials **and** the accessible name when needed |
| `label` | `string` | — | No | Overrides the accessible name |
| `shape` | `"circle" \| "square"` | `"circle"` | No | |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | No | |
| `decorative` | `boolean` | `false` | No | Hides it from assistive technology when the name is already visible |

## 7. Events

None.

## 8. Slots / content

An image, initials, or an icon — in that fallback order. Initials are at most
two characters; three-plus reads as a word, not a monogram.

Initials are **not** derived by splitting on spaces and taking first letters:
that mangles names in many cultures. The adapter takes `name` and derives a
best-effort monogram, and `label` is always available to override it.

## 9. Keyboard behaviour

Not applicable — not interactive. A wrapping Link or Button supplies the
keyboard contract.

## 10. Accessibility

- **Decorative by default when a name is visible.** `alt=""` on the image and
  `aria-hidden="true"` on an initials avatar. Repeating a name that is already
  on screen makes a screen reader say it twice.
- **When the avatar is the only identification**, it needs a name: `alt="Asha
  Rao"` or `aria-label`. This is the case in a compact assignee column.
- **Initials are never the accessible name.** "AR" announced aloud is noise.
- Contrast for initials: `text.secondary` on `background.subtle` — 5.12:1 light,
  5.16:1 dark. Gated by the contrast validator.
- **In a group**, the visible avatars are decorative and the group carries one
  name: "Assigned to Asha Rao, Kiran M and 4 others". Announcing four separate
  images and a "+4" is worse than useless.
- Never convey status with a coloured ring alone (online, away) — pair with text
  or an icon, per "never colour alone".

## 11. Responsive behaviour

Fixed size; never shrinks. Groups overlap by 25% and are capped by the author
with a "+N" avatar rather than by scrolling.

## 12. Theming

Reads `background.subtle` and `text.secondary`. The group's separating outline
uses `background.surface`, so it works on any themed surface.

## 13. Tokens consumed

`avatar.size.{sm,md,lg,xl}` · `color.background.{subtle,surface}` ·
`color.text.secondary` · `radius.{full,md}` · `typography.caption.font-size` ·
`typography.body-md.font-size` · `font.weight.600` · `space.2` · `border.width.focus`

## 14. Examples

```html
<span class="ds-avatar-group">
  <span class="ds-avatar ds-avatar--md" aria-hidden="true">AR</span>
  <span class="ds-avatar ds-avatar--md" aria-hidden="true">KM</span>
  <span class="ds-avatar ds-avatar--md" aria-hidden="true">+4</span>
</span>
<span class="ds-visually-hidden">Assigned to Asha Rao, Kiran M and 4 others</span>
```

## 15. Do

- Show the name beside the avatar wherever there is room.
- Use `square` for organisations, `circle` for people.
- Give a group one accessible name.
- Provide `name` so initials and the fallback name are consistent.

## 16. Don't

| Don't | Instead |
|---|---|
| Announce initials | Use the person's name, or hide it |
| Repeat a visible name in `alt` | `alt=""` |
| A coloured ring for status alone | Add an icon or text |
| Make the avatar itself clickable | Wrap it in a Link or Button |
| More than two initials | Two, or an icon |

## Implementation notes

- **Hardcoded values:** none.
- The group's negative margin is the component's own appearance (a deliberate
  overlap), not spacing between siblings — which is why it is exempt from the
  no-outer-margin rule that applies to primitives.
