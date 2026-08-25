# Level 1 — Primitive Tokens

Status: **Proposed** (Phase 0).
Values and rationale: [Design Language](../design/DESIGN_LANGUAGE.md).

Primitives are raw values with **no meaning attached**. They describe what a
value *is*, never what it is *for*.

## The one rule

> **A component never references a primitive token.**

Components read semantic tokens. If a component needs a value that no semantic
token provides, the correct response is to add a semantic token — not to reach
past the layer. The pipeline's layering validator enforces this.

Primitives exist so that semantic tokens have something consistent to point at,
and so that a palette change is one edit rather than two hundred.

## Families

| Family | Shape | Count |
|---|---|---|
| `color.{brand,neutral,green,amber,red,cyan}.{0,50…950}` | Generated in OKLCH | 67 |
| `space.{0,1,2,3,4,6,8,10,12,16,20}` | 4px base × multiplier | 11 |
| `font.family.{sans,mono}` | Stacks | 2 |
| `font.size.{100…900}` | ~1.2 modular scale in `rem` | 9 |
| `font.weight.{400,500,600,700}` | Numeric | 4 |
| `font.lineHeight.{tight,snug,normal,relaxed}` | Unitless ratios | 4 |
| `font.letterSpacing.{tight,normal,wide}` | `em` | 3 |
| `radius.{none,xs,sm,md,lg,xl,full}` | px | 7 |
| `elevation.{0,1,2,3,4}` | Two-layer shadows | 5 |
| `duration.{instant,fast,normal,slow,deliberate}` | ms | 5 |
| `easing.{standard,emphasized,entrance,exit,linear}` | cubic-bezier | 5 |
| `borderWidth.{none,thin,thick}` | 0 / 1px / 2px | 3 |
| `breakpoint.{sm,md,lg,xl}` | px | 4 |
| `size.icon.{sm,md,lg,xl}` | px | 4 |

Roughly 130 primitives. That is deliberately small. Every additional primitive
is a value someone must choose between, and choice is the cost the system exists
to remove.

## Are primitives themed?

**No.** `color.brand.700` is `#3d5abc` in light theme, dark theme and every
brand theme. What changes between themes is *which primitive each semantic role
points at*.

The exception is a whole-brand theme, which may supply a different primitive
ramp — but it supplies a complete, validated ramp, generated the same way, not a
handful of overridden steps.

## Structure

```text
packages/tokens/src/primitive/
├── color.json
├── dimension.json      # space, radius, borderWidth, size, breakpoint
├── typography.json     # family, size, weight, lineHeight, letterSpacing
├── elevation.json
└── motion.json         # duration, easing
```
