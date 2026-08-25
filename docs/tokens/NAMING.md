# Token Naming

Status: **Proposed** (Phase 0). Enforced by the pipeline's naming validator.

## Grammar

```text
[category].[concept].[property].[variant].[state]
```

Only `category` and `concept` are always required.

| Segment | Meaning | Examples |
|---|---|---|
| `category` | Token family | `color` `space` `font` `radius` `elevation` `duration` `easing` `border` `size` `breakpoint` |
| `concept` | Role or subject | `text` `background` `border` `action` `feedback` `button` |
| `property` | What it controls | `background` `text` `icon` `width` |
| `variant` | Which flavour | `primary` `secondary` `danger` `success` |
| `state` | Interaction state — **always last** | `hover` `active` `focus` `disabled` `selected` |

```text
color.text.primary
color.action.primary.background.hover
color.feedback.error.icon
space.4
font.size.300
duration.normal
button.primary.background.hover
```

## Casing per output

| Context | Form |
|---|---|
| JSON source | `color.text.primary` |
| CSS custom property | `--ds-color-text-primary` |
| SCSS | `$ds-color-text-primary` |
| TypeScript / JavaScript | `tokens["color.text.primary"]`, `cssRef("color.text.primary")` |

One source, three mechanical transforms. Nobody chooses a name twice.

The JS/TS output keeps the dotted path as the key rather than camel-casing it
into an identifier: `colorTextPrimary` would be a fourth spelling of the same
name, and the helpers (`cssVar`, `cssRef`, `resolve`) need the path anyway.

## Rules

1. **Segments are lowercase and hyphenated, never camelCase.**
   `font.line-height`, not `font.lineHeight`. DTCG *type* names stay camelCase
   (`fontWeight`, `cubicBezier`) — those are type identifiers, not path
   segments. The distinction matters because paths become CSS custom property
   names and type names do not.
2. **State is always the final segment.** `…background.hover`, never
   `…hover.background`. This makes every state of a property sort together and
   makes a missing state visible at a glance.
3. **A token cannot also be a namespace.** DTCG groups may not carry a
   `$value`, so `color.action.primary.background` cannot hold a value *and*
   have a `.hover` child. Name the rest state explicitly:
   `background.default`, `background.hover`, `background.active`.
4. **Semantic tokens never name appearance.** `color.text.primary`, never
   `color.text.dark-grey`. Appearance-based names become lies the moment a
   second theme exists — and dark theme shipped in Phase 1.
5. **Primitives never name usage.** `color.brand.700`, never
   `color.button-blue`. A primitive that names one usage will be reused for a
   second, and then its name misleads.
6. **Numeric scales are ordinal, not literal.** `space.4` means "four base
   units", which happens to be 16px today. A density change alters the base
   unit without renaming a single token.
7. **Colour ramps run 50 → 950**, low number = light. Familiar, and leaves room
   to insert steps.
8. **Singular nouns.** `color`, not `colors`.
9. **American spelling.** Matches CSS and DOM vocabulary (`color`, `center`).
10. **No abbreviations** except the universally understood scale suffixes
    (`sm` `md` `lg` `xl`). `background`, not `bg`. `secondary`, not `sec`.
11. **No product, team or app names.** `color.action.primary`, never
    `color.forms-builder.button`.
12. **No numbers in semantic names.** `color.background.surface-raised`, not
    `color.background.surface-2`. Ordinals invite "what happened to surface-3?"

Rules 1–5, 10 and 12 are enforced by the pipeline's naming validator; a
violation fails the build rather than waiting for a reviewer to notice.

## Reserved prefixes

| Prefix | Meaning |
|---|---|
| `--ds-` | Public API. Semver-protected. |
| `--ds-_` | Internal. May change in any release. Never document as public. |
| `--ds-private-*` | Reserved; do not use. |

## Deprecation naming

A deprecated token keeps its name and gains metadata; it is never silently
repointed:

```json
{
  "color": {
    "text": {
      "muted": {
        "$value": "{color.text.secondary}",
        "$deprecated": true,
        "$extensions": {
          "ds.replacement": "color.text.secondary",
          "ds.removeIn": "2.0.0"
        }
      }
    }
  }
}
```

Repointing a token's value without renaming it is the most damaging thing that
can be done to a design system's trust: consumers see a change they did not ask
for and cannot trace. Deprecate, alias, announce, remove at a major.
