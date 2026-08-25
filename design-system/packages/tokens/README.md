# @ds/tokens

The canonical design tokens. **DTCG JSON in, six formats out**, with validation
that fails the build before it emits.

Everything visual in the design system traces to this package. Nothing else may
hold a colour, a spacing value, a radius, a shadow, a duration or a breakpoint.

## See it working

`examples/tokens.html` is a plain HTML page that links `dist/tokens.css` and
nothing else — no bundler, no framework, no build step. Open it in a browser and
press *Toggle theme*.

## Install and use

```html
<!-- Plain HTML: one link, both themes, no build step -->
<link rel="stylesheet" href="node_modules/@ds/tokens/dist/tokens.css">
```

```html
<html data-ds-theme="dark">   <!-- omit for light; set on any element to theme a subtree -->
```

```css
.thing {
  color: var(--ds-color-text-primary);
  padding: var(--ds-space-inset-md);
  border-radius: var(--ds-radius-md);
}
```

```ts
import { cssRef, resolve, type SpaceToken } from "@ds/tokens";

cssRef("color.text.primary");            // "var(--ds-color-text-primary)"
resolve("color.text.primary", "dark");   // "#f5f7fb"

// A prop typed to real tokens: passing "16px" is a compile error.
function pad(space: SpaceToken) {}
```

## Outputs

| File | For |
|---|---|
| `dist/tokens.css` | **Primary.** Primitives, invariant semantics, every theme, reduced motion |
| `dist/themes/light.css`, `dark.css` | Standalone theme blocks, for shipping one theme |
| `dist/themes/system-preference.css` | Opt-in `prefers-color-scheme` following |
| `dist/_tokens.scss` | Sass variables + per-theme value maps |
| `dist/tokens.ts` / `tokens.js` / `tokens.d.ts` | Typed constants, literal unions, helpers |
| `dist/tokens.json` | Flat resolved JSON for design tools and third parties |

`dist/` is **committed but generated**. Never edit it; `npm run check` fails if
it drifts from the source.

## The three levels

```text
PRIMITIVE   color.brand.700 = #3d5abc          a value, no meaning. Components never read these.
SEMANTIC    color.text.primary                 a role. Components read these; themes write these.
COMPONENT   button.height.md                   rationed. None exist yet — they arrive with components.
```

Colour semantics live in `src/theme/*.json` rather than in `src/semantic/`,
because every one of them is theme-dependent. Putting them in both places would
mean two sources for one decision.

## Commands

```bash
pnpm --filter @ds/tokens validate              # every gate; emits nothing
pnpm --filter @ds/tokens validate -- --contrast # + the full contrast report
pnpm --filter @ds/tokens build                 # validate, then emit dist/
pnpm --filter @ds/tokens check                 # rebuild and fail on any dist/ drift
pnpm --filter @ds/tokens test                  # 47 tests
pnpm --filter @ds/tokens generate:color        # regenerate the OKLCH ramps
```

## Validation gates

Validation runs **before** emit, so a broken token set never produces output.

| Gate | Catches |
|---|---|
| schema | Missing/invalid `$value` or `$type`, unknown DTCG keys, and a token that is also a group |
| generated | `src/primitive/color.json` hand-edited instead of regenerated |
| references | Unresolved `{token.path}`, reference cycles, refs that resolve in one theme only |
| naming | camelCase segments, misplaced state segments, appearance words in semantic names, abbreviations |
| duplicates | Two primitives in one family holding the same value |
| css names | Two token paths that would flatten to one custom property |
| layering | A primitive holding a reference, a semantic holding a literal, a component token skipping the semantic layer |
| theme completeness | A theme missing a token, or redefining a primitive |
| theme manifest | An unregistered theme file, or a default that does not exist |
| **contrast** | **Any documented pair below its WCAG 2.2 target, in any theme** |
| orphans | Primitives nothing references *(warning)* |

### Why the contrast gate is the important one

Contrast errors are invisible in code review, trivially introduced by a small
palette tweak, and expensive to find in an audit. Here they are a build failure.

Pairs in `src/contrast-pairs.json` name **semantic** tokens, so a new theme is
checked the moment it exists — nobody has to remember to add it.

It has already earned its place. On its first run it caught
`color.border.interactive` at **2.90:1** against the page canvas, below the 3:1
that SC 1.4.11 requires for form control borders. The Phase 0 proposal had
checked that token against the card surface but not against the page
background, so a form control sitting directly on the page would have shipped
non-compliant. Light theme now uses `neutral.600` (4.00:1).

Current state: **58 gated pairs across 2 themes, 0 failing.**

## Design decisions worth knowing

**CSS keeps the reference chain.** `--ds-color-text-primary` emits as
`var(--ds-color-neutral-900)`, not as `#35383e`. Overriding one primitive
therefore cascades, DevTools shows the chain, and reduced motion works by
zeroing four duration primitives instead of every duration in the system.

**Reduced motion lives at the token layer**, so no component can forget it.

**Tokens are not in a cascade layer**, deliberately. A consumer's own `:root`
override should win without them needing to know our layer order. Component CSS
in `@ds/styles` *is* layered.

**Light is the `:root` default**, so a page that configures nothing is still
correct and accessible. The theme manifest (`src/themes.json`) names the default
explicitly rather than letting alphabetical ordering decide it.

**System preference is opt-in.** `themes/system-preference.css` is a separate
file, guarded with `:root:not([data-ds-theme="light"])` so an explicit user
choice wins in *both* directions — someone on a dark OS can still choose light.

**Sass gets custom properties, not literals.** `$ds-color-text-primary` is
`var(--ds-color-text-primary)`, so Sass consumers keep runtime theming rather
than baking one theme in at build time. Resolved literals are available in the
`$ds-*-values` maps for the rare case where Sass must compute with them.

## Adding a theme

1. Copy `src/theme/light.json` and reassign the values.
2. Register it in `src/themes.json`.
3. `pnpm --filter @ds/tokens build`.

Completeness and contrast are checked automatically. **No component changes** —
that is the acceptance test for the whole architecture. If a component would
need to change, it was reading a primitive or hardcoding a value, and that is
the bug.

## Adding a token

Read [token governance](../../../docs/governance/TOKEN_GOVERNANCE.md) first. The
short version: search, reuse, justify, then create. Most requests should end at
"reuse" — and a request that arises because someone could not *find* an existing
token is a documentation bug, not a reason to add a duplicate.

## Reconciliations with the Phase 0 proposal

Implementation surfaced four places where the approved documents needed
adjusting. Each is a change to the docs, recorded here so the divergence is
visible rather than silent:

| Phase 0 said | Now | Why |
|---|---|---|
| `color.action.primary.background` with a `.hover` child | `background.default` / `.hover` / `.active` | DTCG groups cannot carry a `$value`, so a token cannot also be a namespace. The schema gate rejects it |
| `borderWidth`, `font.lineHeight`, `font.letterSpacing` | `border-width`, `font.line-height`, `font.letter-spacing` | The naming grammar requires lowercase hyphenated segments; the naming gate rejected the camelCase originals |
| Colour semantics in `semantic/color.json` *and* `theme/light.json` | Only in `theme/*.json` | Every colour semantic is theme-dependent; two files meant two sources for one decision |
| Nine per-size line heights in the design language | Four ratios paired with sizes by the type roles | The design language stated the *principle* (line height falls as size rises) with illustrative values; four ratios realise it and keep the vocabulary small |
| Four heading type roles | Six (`heading.1`–`heading.6`) | `@ds/styles` needs base styles for all six HTML heading levels; mapping `h5`/`h6` to an unrelated role would have broken the hierarchy |

`docs/design/palette-verification.js` has been removed: this pipeline supersedes
it, and two contrast checkers would be exactly the duplication the system
forbids.
