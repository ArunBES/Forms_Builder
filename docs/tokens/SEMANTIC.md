# Level 2 — Semantic Tokens

Status: **Proposed** (Phase 0).

Semantic tokens are **the theming surface** and **what components consume**.
They name a role — what a colour is *for* — so that a theme can change the
answer without any component changing.

```text
color.text.primary          →  "the colour body text should be"
color.brand.900             →  "a particular dark indigo"      ← primitive, not for components
```

## Rules

1. Components read semantic tokens. Always.
2. Themes override semantic tokens. Only.
3. Every semantic token must be defined in **every** theme — enforced in CI.
4. A semantic token points at a primitive, or at another semantic token. It
   never holds a raw value.
5. Names describe role, never appearance ([naming](NAMING.md) rule 2).

## Colour semantics

Light and dark mappings, with every documented pair contrast-verified by the
token pipeline's contrast gate (`pnpm --filter @ds/tokens validate -- --contrast`).
The authoritative values are `packages/tokens/src/theme/*.json`; the table below
is documentation of the roles.

| Semantic token | Light | Dark | Role |
|---|---|---|---|
| `color.background.canvas` | `neutral.50` | `neutral.950` | Page background |
| `color.background.surface` | `neutral.0` | `neutral.900` | Cards, panels, menus |
| `color.background.surface-raised` | `neutral.0` | `neutral.800` | Popovers, dialogs — above surface |
| `color.background.subtle` | `neutral.100` | `neutral.800` | Table headers, inset areas |
| `color.background.inverse` | `neutral.900` | `neutral.100` | Tooltips |
| `color.text.primary` | `neutral.900` | `neutral.50` | Body and headings |
| `color.text.secondary` | `neutral.700` | `neutral.300` | Help text, captions |
| `color.text.disabled` | `neutral.500` | `neutral.500` | Disabled labels (contrast-exempt) |
| `color.text.inverse` | `neutral.0` | `neutral.950` | Text on inverse/action surfaces |
| `color.text.link` | `brand.700` | `brand.300` | Links — always underlined |
| `color.border.subtle` | `neutral.200` | `neutral.800` | Dividers, decorative rules |
| `color.border.default` | `neutral.300` | `neutral.700` | Card and container edges |
| `color.border.interactive` | `neutral.500` | `neutral.500` | Form control borders (needs 3:1) |
| `color.border.focus` | `brand.600` | `brand.400` | Focus ring |
| `color.action.primary.background` | `brand.700` | `brand.400` | Primary button rest |
| `color.action.primary.background.hover` | `brand.800` | `brand.300` | Primary button hover |
| `color.action.primary.background.active` | `brand.900` | `brand.200` | Primary button pressed |
| `color.action.primary.text` | `neutral.0` | `neutral.950` | Label on primary action |
| `color.action.danger.background` | `red.700` | `red.400` | Destructive action |
| `color.action.danger.text` | `neutral.0` | `neutral.950` | Label on destructive action |
| `color.feedback.success.text` | `green.700` | `green.300` | Success message text |
| `color.feedback.success.icon` | `green.600` | `green.400` | Success icon / border |
| `color.feedback.warning.text` | `amber.700` | `amber.300` | Warning message text |
| `color.feedback.warning.icon` | `amber.500` | `amber.400` | Warning icon / border |
| `color.feedback.error.text` | `red.700` | `red.300` | Error message text |
| `color.feedback.error.icon` | `red.600` | `red.400` | Error icon / border |
| `color.feedback.info.text` | `cyan.700` | `cyan.300` | Info message text |
| `color.feedback.info.icon` | `cyan.600` | `cyan.400` | Info icon / border |

Note that `color.action.primary.*` **inverts** between themes — light theme uses
a dark fill with light text, dark theme a light fill with dark text. White text
on the brand mid-tones cannot reach 4.5:1 (measured 4.44:1 and 3.20:1). This is
the clearest illustration of why themes remap semantics rather than restyle
components.

## Non-colour semantics

Spacing, type and motion get semantic aliases too, so components express intent
rather than magnitude:

| Semantic token | Points at | Meaning |
|---|---|---|
| `space.inset.sm` / `.md` / `.lg` | `space.3` / `4` / `6` | Padding inside a surface |
| `space.stack.sm` / `.md` / `.lg` | `space.2` / `4` / `6` | Vertical gap between blocks |
| `space.inline.sm` / `.md` / `.lg` | `space.1` / `2` / `4` | Horizontal gap between inline items |
| `typography.body.md` | size 300 + normal line height | Default body text |
| `typography.label` | size 200 + weight 500 | Form labels, table headers |
| `typography.heading.1` … `.4` | sizes 800 … 500 | Heading hierarchy |
| `elevation.surface.raised` | `elevation.2` | Menus, popovers |
| `elevation.surface.overlay` | `elevation.3` | Dialogs, drawers |
| `duration.state` | `duration.fast` | Hover/focus feedback |
| `duration.transition` | `duration.normal` | Enter/exit |
| `border.width.interactive` | `borderWidth.thin` | Form control borders |
| `border.width.focus` | `borderWidth.thick` | Focus ring — 2px minimum |

The `inset` / `stack` / `inline` distinction is the important one: it lets a
future density mode change padding without changing the gaps between blocks,
because the two intents are named separately rather than both being `space.4`.

## Structure

```text
packages/tokens/src/semantic/     # theme-invariant semantics
├── space.json
├── typography.json
├── elevation.json
├── motion.json
└── border.json

packages/tokens/src/theme/        # everything a theme reassigns
├── light.json                    # the default, emitted on :root
└── dark.json

packages/tokens/src/themes.json   # names the default explicitly
packages/tokens/src/contrast-pairs.json
```

**Colour semantics live only in `theme/*.json`.** The Phase 0 proposal placed
them in `semantic/color.json` as well, with the theme files overriding — but
every colour semantic is theme-dependent, so that meant two files defining one
decision. `light.json` is written out explicitly rather than implied, so
theme-completeness validation compares two symmetric files and no theme is
special-cased.
