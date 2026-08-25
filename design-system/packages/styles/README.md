# @ds/styles

Foundation CSS: **cascade layers, reset and base element styles**. Plain CSS,
token-driven, no build step required to consume it.

This is what makes semantic HTML look deliberate before a single component
exists — and it is the package that proves the design system's base case is a
document, not a framework.

## Use it

```html
<!-- Everything in one request: tokens, layers, reset, base -->
<link rel="stylesheet" href="node_modules/@ds/styles/dist/ds.full.css">
```

```html
<!-- Or keep tokens separate, if you cache or theme them independently -->
<link rel="stylesheet" href="node_modules/@ds/tokens/dist/tokens.css">
<link rel="stylesheet" href="node_modules/@ds/styles/dist/ds.css">
```

```html
<html data-ds-theme="dark">   <!-- omit for light; set on any element to theme a subtree -->
```

That is the whole integration. Write semantic HTML and it is styled — see
[`examples/base.html`](examples/base.html), a page with **no class attributes
at all**.

## Outputs

| File | Contains | Size |
|---|---|---|
| `dist/ds.css` | Layers, reset, base. Requires `@ds/tokens/tokens.css` | ~14 kB |
| `dist/ds.min.css` | The same, minified | ~6 kB |
| `dist/ds.full.css` | Tokens inlined + layers + reset + base | ~29 kB |
| `dist/ds.full.min.css` | The same, minified | ~19 kB |

`dist/` is committed but generated. `npm run check` fails if it drifts.

## Cascade layers

```css
@layer ds.reset, ds.base, ds.theme, ds.components, ds.utilities;
```

All five are declared up front even though `ds.components` and `ds.utilities`
are still empty. **Layer order is fixed by the first declaration the browser
sees**, so establishing it now means Phase 2 can start filling `ds.components`
without reordering anything a consumer already has.

### What this buys a consumer

Everything this system ships is inside `ds.*`. **Unlayered CSS beats every
layer, regardless of specificity.** So a consumer overriding our styles needs
no `!important`, no `:where()` tricks, and no specificity escalation:

```css
/* A consumer's own rule. Specificity 0,0,1. Wins over ds.base. */
p { color: rebeccapurple; }
```

That includes a utility framework's output — the Tailwind in this repository's
Forms Builder app overrides base styles automatically, because Tailwind's
utilities are unlayered.

This is asserted in a real browser by the test suite, not just claimed.

## What is deliberately absent

**No blanket `prefers-reduced-motion` reset.** The conventional
`*, *::before, *::after { animation-duration: 0.01ms !important }` is missing
on purpose: reduced motion is handled at the **token** layer in `@ds/tokens`,
where no component can forget it, and `!important` would remove the consumer's
last escape hatch.

**No `-webkit-font-smoothing: antialiased`.** It thins glyphs on macOS, which
lowers effective contrast. Accessibility outranks taste (Principle 1).

**No stripping of `<button>` appearance.** The conventional reset flattens
`<button>` to a bare text run so a component can restyle it. But a reset must
not remove an affordance nothing replaces: until Button ships in Phase 2, a
stripped `<button>` looks like body text — a usability *and* accessibility
regression in exactly the plain-HTML case this system treats as first-class.
`.ds-button` will reset its own appearance when it exists. That is a
component's job, not the reset's.

**No components and no utilities.** Phase 2 and beyond.

## Validation gates

```bash
pnpm --filter @ds/styles validate    # stylelint + the three gates below
pnpm --filter @ds/styles build       # validate, then emit dist/
pnpm --filter @ds/styles check       # rebuild and fail on any dist/ drift
pnpm --filter @ds/styles test        # 34 tests
```

| Gate | Catches |
|---|---|
| **cascade layers** | A rule outside any layer, a changed layer order, a missing declaration, or Phase 1 code landing in `ds.components` |
| **token usage** | A `var(--ds-…)` that `@ds/tokens` does not define, and primitive *colour* tokens that would bypass theming |
| **no hardcoded values** | Literal colours, lengths, durations and `!important` |
| stylelint | General CSS correctness and consistency |

### The token-usage gate is the cross-package one

A typo like `var(--ds-color-text-primry)` is otherwise **silent**: the property
resolves to nothing, the element inherits, and the result usually looks *almost*
right. This gate reads the actual token set `@ds/tokens` publishes and fails on
any reference that is not in it.

It also rejects primitive colours (`--ds-color-brand-700`) outside the theme
layer, because colour is the theme-dependent family and reading a primitive
directly is how a rule quietly opts out of theming. Non-colour primitives —
`--ds-radius-md`, `--ds-space-4` — are theme-invariant and carry no such risk,
so they are allowed. The rule targets the actual failure mode rather than being
applied dogmatically.

### The escape hatch requires a reason

A hardcoded value is permitted where it genuinely is not a design decision —
but only with a written justification, per the quality gates:

```css
text-underline-offset: 0.15em; /* ds-allow: optical alignment relative to the glyph, not a value on the spacing scale */
```

`validate` prints every allowance, so the exceptions stay visible instead of
accumulating quietly. There are currently **two**, both in this package.
A bare `/* ds-allow */` with no reason does not count.

## Contributing

Read [CONTRIBUTING.md](../../../CONTRIBUTING.md) and
[ADR-0004](../../../docs/architecture/adr/0004-css-authoring-and-delivery.md)
first. In short: plain CSS, `ds-` prefixed classes, flat specificity, logical
properties, tokens for every design value, and never `!important`.
