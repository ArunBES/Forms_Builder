# Design Language

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Related: [Motion](MOTION.md) · [Iconography](ICONOGRAPHY.md) ·
[Responsive](RESPONSIVE.md) · [Token strategy](../../TOKEN_STRATEGY.md)

There is no existing brand, no existing Figma library and no existing component
set. This document creates the visual language from scratch and records why each
decision was made. **No value here is arbitrary** — every one is either derived
from a rule, verified by measurement, or justified in prose.

> **Verification.** Every hex and every contrast ratio below is generated, not
> typed by hand. Since Phase 1 the token pipeline owns this: the ramps come from
> `packages/tokens/lib/color.mjs` and the ratios from the contrast gate, which
> runs in CI and fails the build. Reproduce with:
>
> ```bash
> pnpm --filter @ds/tokens validate -- --contrast
> ```
>
> The authoritative values are the token source in `packages/tokens/src/`; the
> tables here are documentation of the design decisions behind them.

---

## 1. Colour

### Method

Ramps are generated in **OKLCH** at a fixed hue per family, with a shared
lightness curve across all families and a chroma curve that peaks mid-ramp and
falls off at the ends. Chroma is clamped per step by binary search to stay
inside sRGB.

Why OKLCH rather than picking hexes by eye:

- **Perceptual uniformity.** `brand.500` and `green.500` have the same apparent
  lightness, so swapping a semantic role between families does not change
  contrast unexpectedly.
- **Predictable ramps.** Step 700 is always a text-safe weight on a light
  surface; step 300 is always text-safe on a dark surface. That regularity is
  what makes the dark theme a *remapping* rather than a redesign.
- **Reproducible.** Adding a brand hue means adding one number, not curating
  eleven hexes.

### Hues

| Family | Hue | Rationale |
|---|---|---|
| `brand` | 268° | Anchored on the indigo already used by this repository's Forms Builder app (`#3b5bdb`), so adoption is a continuation rather than a rebrand. Documented continuity, not an invented preference |
| `neutral` | 268° @ very low chroma | Neutrals share the brand hue, so greys sit harmoniously against brand colours instead of reading muddy |
| `green` | 152° | Success |
| `amber` | 78° | Warning. Amber rather than yellow, because pure yellow cannot reach 4.5:1 on white without going brown |
| `red` | 27° | Error and destructive |
| `cyan` | 215° | Information. Deliberately separated from the 268° brand hue so "informational" never reads as "branded" |

Six families is the complete set. A seventh needs a governance case.

### Ramps

#### `color.brand`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `brand.50` | `#f3f7ff` | 1.07:1 | 14.46:1 |
| `brand.100` | `#e5edff` | 1.17:1 | 13.23:1 |
| `brand.200` | `#d0deff` | 1.35:1 | 11.52:1 |
| `brand.300` | `#b4c9ff` | 1.65:1 | 9.42:1 |
| `brand.400` | `#8baaff` | 2.26:1 | 6.87:1 |
| `brand.500` | `#6389ff` | 3.20:1 | 4.85:1 |
| `brand.600` | `#4e70e1` | 4.44:1 | 3.50:1 |
| `brand.700` | `#3d5abc` | 6.20:1 | 2.50:1 |
| `brand.800` | `#2f4693` | 8.68:1 | 1.79:1 |
| `brand.900` | `#22336c` | 11.94:1 | 1.30:1 |
| `brand.950` | `#142049` | 15.76:1 | 1.01:1 |

#### `color.neutral`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `neutral.50` | `#f5f7fb` | 1.07:1 | 14.48:1 |
| `neutral.100` | `#eaedf4` | 1.17:1 | 13.25:1 |
| `neutral.200` | `#d9dee9` | 1.35:1 | 11.52:1 |
| `neutral.300` | `#c5cad8` | 1.64:1 | 9.47:1 |
| `neutral.400` | `#a8aebc` | 2.22:1 | 6.98:1 |
| `neutral.500` | `#8c92a0` | 3.12:1 | 4.98:1 |
| `neutral.600` | `#757a87` | 4.29:1 | 3.62:1 |
| `neutral.700` | `#5f636e` | 6.01:1 | 2.59:1 |
| `neutral.800` | `#494d56` | 8.47:1 | 1.83:1 |
| `neutral.900` | `#35383e` | 11.75:1 | 1.32:1 |
| `neutral.950` | `#222429` | 15.53:1 | 1.00:1 |

#### `color.green`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `green.50` | `#e6feeb` | 1.06:1 | 14.60:1 |
| `green.100` | `#cdfad8` | 1.15:1 | 13.50:1 |
| `green.200` | `#abf2bd` | 1.30:1 | 11.95:1 |
| `green.300` | `#85e3a0` | 1.56:1 | 9.98:1 |
| `green.400` | `#5cc87f` | 2.10:1 | 7.41:1 |
| `green.500` | `#3cab64` | 2.92:1 | 5.32:1 |
| `green.600` | `#24914f` | 4.01:1 | 3.87:1 |
| `green.700` | `#15763e` | 5.69:1 | 2.73:1 |
| `green.800` | `#115c30` | 8.09:1 | 1.92:1 |
| `green.900` | `#0d4322` | 11.39:1 | 1.36:1 |
| `green.950` | `#062c14` | 15.24:1 | 1.02:1 |

#### `color.amber`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `amber.50` | `#fff5e7` | 1.08:1 | 14.39:1 |
| `amber.100` | `#ffeac9` | 1.18:1 | 13.21:1 |
| `amber.200` | `#ffd79a` | 1.36:1 | 11.42:1 |
| `amber.300` | `#fcbe55` | 1.66:1 | 9.34:1 |
| `amber.400` | `#e39f08` | 2.28:1 | 6.82:1 |
| `amber.500` | `#c08600` | 3.16:1 | 4.92:1 |
| `amber.600` | `#a17000` | 4.35:1 | 3.57:1 |
| `amber.700` | `#845a00` | 6.10:1 | 2.55:1 |
| `amber.800` | `#674600` | 8.56:1 | 1.81:1 |
| `amber.900` | `#4c3200` | 11.91:1 | 1.30:1 |
| `amber.950` | `#332000` | 15.59:1 | 1.00:1 |

#### `color.red`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `red.50` | `#fff4f2` | 1.08:1 | 14.40:1 |
| `red.100` | `#ffe6e3` | 1.19:1 | 13.07:1 |
| `red.200` | `#ffd2cc` | 1.37:1 | 11.34:1 |
| `red.300` | `#ffb5ac` | 1.69:1 | 9.21:1 |
| `red.400` | `#ff8579` | 2.36:1 | 6.57:1 |
| `red.500` | `#ee5a50` | 3.38:1 | 4.59:1 |
| `red.600` | `#ce443c` | 4.65:1 | 3.34:1 |
| `red.700` | `#ab332d` | 6.48:1 | 2.40:1 |
| `red.800` | `#862723` | 9.02:1 | 1.72:1 |
| `red.900` | `#621c19` | 12.36:1 | 1.26:1 |
| `red.950` | `#42100e` | 16.00:1 | 1.03:1 |

#### `color.cyan`

| Step | Hex | vs white | vs `neutral.950` |
|---|---|---|---|
| `cyan.50` | `#e9faff` | 1.07:1 | 14.48:1 |
| `cyan.100` | `#cdf5ff` | 1.16:1 | 13.38:1 |
| `cyan.200` | `#a0ecff` | 1.32:1 | 11.78:1 |
| `cyan.300` | `#60defa` | 1.58:1 | 9.85:1 |
| `cyan.400` | `#15c2e1` | 2.14:1 | 7.27:1 |
| `cyan.500` | `#00a4bf` | 2.97:1 | 5.22:1 |
| `cyan.600` | `#0089a0` | 4.13:1 | 3.76:1 |
| `cyan.700` | `#006f83` | 5.83:1 | 2.66:1 |
| `cyan.800` | `#005766` | 8.22:1 | 1.89:1 |
| `cyan.900` | `#00404c` | 11.43:1 | 1.36:1 |
| `cyan.950` | `#002a32` | 15.25:1 | 1.02:1 |

`neutral.0` (`#ffffff`) exists as an explicit token; pure white is a surface,
not the absence of colour.

### Semantic mapping

Components consume **only** these. Primitives never appear in component CSS.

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
| `color.border.interactive` | `neutral.600` | `neutral.500` | Form control borders (needs 3:1) |
| `color.border.focus` | `brand.600` | `brand.400` | Focus ring |
| `color.action.primary.background.default` | `brand.700` | `brand.400` | Primary button rest |
| `color.action.primary.background.hover` | `brand.800` | `brand.300` | Primary button hover |
| `color.action.primary.background.active` | `brand.900` | `brand.200` | Primary button pressed |
| `color.action.primary.text` | `neutral.0` | `neutral.950` | Label on primary action |
| `color.action.danger.background.default` | `red.700` | `red.400` | Destructive action rest |
| `color.action.danger.background.hover` | `red.800` | `red.300` | Destructive action hover |
| `color.action.danger.background.active` | `red.900` | `red.200` | Destructive action pressed |
| `color.action.danger.text` | `neutral.0` | `neutral.950` | Label on destructive action |
| `color.feedback.success.text` | `green.700` | `green.300` | Success message text |
| `color.feedback.success.icon` | `green.600` | `green.400` | Success icon / border |
| `color.feedback.warning.text` | `amber.700` | `amber.300` | Warning message text |
| `color.feedback.warning.icon` | `amber.500` | `amber.400` | Warning icon / border |
| `color.feedback.error.text` | `red.700` | `red.300` | Error message text |
| `color.feedback.error.icon` | `red.600` | `red.400` | Error icon / border |
| `color.feedback.info.text` | `cyan.700` | `cyan.300` | Info message text |
| `color.feedback.info.icon` | `cyan.600` | `cyan.400` | Info icon / border |

### Verified contrast

The contrast table is no longer maintained by hand here — the token pipeline
generates it and gates the build on it. Run
`pnpm --filter @ds/tokens validate -- --contrast` for the current report.

**Current state: 58 gated pairs across light and dark, 0 failing.**

Pairs are declared in `packages/tokens/src/contrast-pairs.json` and name
*semantic* tokens, so any theme added later is checked automatically.

### Three decisions worth calling out

**Primary action uses `brand.700`, not `brand.600`.** White text on `brand.600`
measures **4.44:1** — a hair under the 4.5:1 required by SC 1.4.3. It would pass
casual review and fail an audit. `brand.700` gives 6.20:1. This is exactly the
class of error the pipeline's contrast validator exists to prevent.

**Dark theme inverts the action, rather than reusing the light fill.** White on
`brand.600` (4.44:1) and white on `brand.500` (3.20:1) both fail. So in dark
theme the primary action becomes a *light* fill (`brand.400`) with *dark* ink
(`neutral.950`) — 6.87:1. Dark theme is therefore not "the same buttons on a
dark page"; it is a genuine remapping of semantic roles, which is precisely what
the three-level token architecture is for.

**Form control borders use `neutral.600` in light theme, not `neutral.500`.**
This was found by the contrast gate on its first run, after this document was
approved. `neutral.500` measures 3.12:1 against a white card surface — which is
what Phase 0 checked — but only **2.90:1** against the page canvas, below the
3:1 SC 1.4.11 requires for UI component boundaries. A form control sitting
directly on the page background would have shipped non-compliant. `neutral.600`
gives 4.29:1 on surface and 4.00:1 on canvas. Dark theme was already compliant
and still uses `neutral.500`.

**Disabled text is intentionally low contrast** (3.12:1). SC 1.4.3 exempts
disabled controls. Because of that, disabled state is never the *only* signal
that something is unavailable — see [ACCESSIBILITY.md](../../ACCESSIBILITY.md).

---

## 2. Typography

### Font family

The default is a **system font stack**. No web font ships in v1.

```text
font.family.sans:  ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
                   "Helvetica Neue", Arial, sans-serif
font.family.mono:  ui-monospace, SFMono-Regular, "SF Mono", Consolas,
                   "Liberation Mono", Menlo, monospace
```

*Rationale (Principle 9):* zero network cost, no FOUT/FOIT, no licensing, and
excellent script coverage. A brand typeface is a **token swap** — one primitive
changes and the whole system follows — so choosing not to ship one now costs
nothing later. The stack is a token precisely so this stays true.

### Scale

A ~1.2 modular scale, snapped to whole pixels at 16px root, expressed in `rem`
so it honours the user's browser font size (SC 1.4.4).

| Token | Size | rem | Line height | Letter spacing | Typical use |
|---|---|---|---|---|---|
| `font.size.100` | 12px | 0.75 | 1.33 | +0.01em | Captions, legal, table meta |
| `font.size.200` | 14px | 0.875 | 1.43 | 0 | Labels, help text, dense UI |
| `font.size.300` | 16px | 1 | 1.5 | 0 | **Body default** |
| `font.size.400` | 18px | 1.125 | 1.56 | 0 | Lead paragraph |
| `font.size.500` | 20px | 1.25 | 1.4 | −0.005em | H4 |
| `font.size.600` | 24px | 1.5 | 1.33 | −0.01em | H3 |
| `font.size.700` | 30px | 1.875 | 1.27 | −0.015em | H2 |
| `font.size.800` | 36px | 2.25 | 1.22 | −0.02em | H1 |
| `font.size.900` | 48px | 3 | 1.17 | −0.025em | Display |

Rules encoded in the scale:

- **Body is 16px.** Smaller body text is a readability and mobile-zoom problem,
  not a density solution.
- **Line height decreases as size increases** — long body lines need air; large
  headings look loose at the same ratio.
- **Letter spacing tightens as size increases** and loosens below 14px. Optical
  correction, applied by rule rather than per case.
- **Line length** for body copy is capped at ~70 characters via `Container`.

### Weights

`400` regular · `500` medium · `600` semibold · `700` bold.

Four weights only. Hierarchy comes from size and colour first, weight second.
No light weights below 400 — they fail contrast perception at small sizes even
when the measured ratio passes.

### Roles

Semantic type tokens pair size, weight, line height and spacing so components
never assemble type by hand:

```text
typography.display        typography.heading.1 … 4
typography.body.lg        typography.body.md      typography.body.sm
typography.label          typography.caption      typography.code
```

---

## 3. Spacing

**4px base unit; the scale is the multiplier.** `space.4` = 16px.

| Token | px | Use |
|---|---|---|
| `space.0` | 0 | Reset |
| `space.1` | 4 | Icon-to-label, tight inline gaps |
| `space.2` | 8 | Inside small controls |
| `space.3` | 12 | Control padding (`sm`) |
| `space.4` | 16 | **Default gap**; card padding (`sm`) |
| `space.6` | 24 | Between related groups; card padding (`md`) |
| `space.8` | 32 | Between sections |
| `space.10` | 40 | Section padding |
| `space.12` | 48 | Between major regions |
| `space.16` | 64 | Page-level rhythm |
| `space.20` | 80 | Hero / page top |

*Rationale:* 4px is the smallest unit that stays crisp at 1x and divides evenly
at 1.5x and 2x. The scale is sparse on purpose — every extra step is a decision
handed back to the consumer (Principle 5). There is no `space.5`, `7`, `9`,
`11`; if a layout needs 20px, it almost always needs 16 or 24.

Naming is the multiplier, not the pixel value, so a future density mode can
change the base unit without renaming every token.

---

## 4. Radius

| Token | Value | Use |
|---|---|---|
| `radius.none` | 0 | Tables, flush edges, full-bleed |
| `radius.xs` | 2px | Tags, small indicators |
| `radius.sm` | 4px | Inputs, checkboxes, small buttons |
| `radius.md` | 6px | **Default** — buttons, selects |
| `radius.lg` | 8px | Cards, popovers, alerts |
| `radius.xl` | 12px | Dialogs, drawers, large surfaces |
| `radius.full` | 9999px | Avatars, pills, switches, spinners |

*Rationale:* radius scales with surface size — a 6px radius on a dialog looks
mean, a 12px radius on an input looks like a toy. Nesting rule: an inner
element's radius should be the outer radius minus its padding, so use one step
down when nesting.

---

## 5. Elevation

Five levels. Each is a **two-layer shadow** — a tight, near-opaque contact
shadow plus a wider, softer ambient shadow — because a single blur reads as fog
rather than as height.

| Token | Use | Light theme |
|---|---|---|
| `elevation.0` | Flush content | `none` |
| `elevation.1` | Cards, resting surfaces | contact 1px + ambient 2px |
| `elevation.2` | Dropdowns, menus, popovers | contact 2px + ambient 4px |
| `elevation.3` | Dialogs, drawers | contact 4px + ambient 12px |
| `elevation.4` | Toasts, transient overlays | contact 8px + ambient 24px |

Shadow colour is a **tinted neutral** (`neutral.950` at low alpha), never pure
black — black shadows over coloured surfaces read grey and dead.

**Dark theme changes the mechanism, not just the values.** Shadows barely read
on dark backgrounds, so elevation in dark theme is carried primarily by
**surface lightness** (`background.surface` → `surface-raised`), with a
reduced shadow for edge definition only. This is another case where a theme
remaps semantics rather than restyling components.

Elevation is never decorative. A raised surface must be genuinely above others
in the interaction model.

---

## 6. Motion, icons, responsiveness

See [MOTION.md](MOTION.md), [ICONOGRAPHY.md](ICONOGRAPHY.md) and
[RESPONSIVE.md](RESPONSIVE.md).

---

## 7. Open questions for review

1. **Brand hue.** 268° inherits the existing app's indigo. If a brand identity
   exists or is planned, this is one number to change — but it should be changed
   deliberately, now, rather than drifted into later.
2. **Web font.** System stack is the v1 default. Is there an intended brand
   typeface? The decision is cheap now and disruptive after adoption.
3. **Density.** One density in v1. A compact mode for data-dense screens would
   scale the 4px base unit — worth confirming whether it is anticipated, since
   it affects token naming (which is why the scale is named by multiplier).
4. **High contrast.** Architected for, scheduled in Phase 5. Confirm whether any
   consumer needs it sooner.
