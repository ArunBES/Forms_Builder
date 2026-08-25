# Token Strategy

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Detail: [Naming](docs/tokens/NAMING.md) · [Primitives](docs/tokens/PRIMITIVES.md) ·
[Semantic](docs/tokens/SEMANTIC.md) · [Component](docs/tokens/COMPONENT_TOKENS.md) ·
[Theming](docs/tokens/THEMING.md) · [Pipeline](docs/tokens/PIPELINE.md) ·
[Governance](docs/governance/TOKEN_GOVERNANCE.md)

## 1. Canonical source

**DTCG-aligned JSON** in `packages/tokens/src/`, transformed by **Style
Dictionary v4**. See [ADR-0002](docs/architecture/adr/0002-canonical-token-format-and-pipeline.md).

SCSS, Tailwind config, TypeScript constants and CSS custom properties are all
**outputs**. None of them may be edited by hand; CI fails if a rebuild produces
a diff.

```json
{
  "color": {
    "brand": {
      "700": { "$type": "color", "$value": "#3d5abc" }
    }
  }
}
```

## 2. Three levels

```text
Level 1  PRIMITIVE   raw value, no meaning         color.brand.700 = #3d5abc
             │                                     Never used directly by a component.
             ▼
Level 2  SEMANTIC    role and intent               color.action.primary.background
             │                                     = {color.brand.700}
             │                                     The theming surface. What components use.
             ▼
Level 3  COMPONENT   per-component override        button.primary.background
                                                   = {color.action.primary.background}
                                                   Only when justified.
```

**Rule: components consume semantic tokens.** Component tokens exist only where
a component genuinely needs a value the semantic layer should not dictate for
everything else — and each one must be justified in review.

### Why three levels and not two

Two levels (primitive → component) makes theming impossible without touching
every component. Two levels (primitive → semantic only) works until a single
component needs to diverge and there is nowhere to put that divergence except a
new semantic token that pollutes the shared vocabulary. Three levels keeps the
shared vocabulary small and gives divergence a bounded home.

### Why component tokens are rationed

Every component token is a permanent public API surface and a thing themes may
be expected to override. Ninety percent of components need none. The default
answer to "should this be a component token?" is **no**.

## 3. Naming

```text
[category].[concept].[property].[variant].[state]
```

| Rule | Example |
|---|---|
| Lowercase, dot-separated in JSON | `color.text.primary` |
| Kebab-case with `--ds-` prefix in CSS | `--ds-color-text-primary` |
| camelCase in TS/JS | `colorTextPrimary` |
| State is always the last segment | `color.action.primary.background.hover` |
| Never name by appearance at the semantic level | `color.text.primary`, **not** `color.text.dark-grey` |
| Numeric scales are ordinal, not pixel values | `space.4` = 16px (4 × 4px base) |

The last rule is load-bearing: `color.text.dark-grey` becomes a lie the moment
dark theme exists. See [docs/tokens/NAMING.md](docs/tokens/NAMING.md).

## 4. Outputs

| Output | File | Consumer |
|---|---|---|
| CSS custom properties | `tokens.css` | **Primary** — all web consumers, all frameworks |
| Theme CSS | `themes/light.css`, `themes/dark.css` | Theming |
| SCSS variables + maps | `_tokens.scss` | Sass build pipelines |
| TypeScript | `tokens.ts` (typed const + union types) | TS consumers, adapters, tests |
| JavaScript | `tokens.js` (ESM) | JS consumers, build tools |
| Flat JSON | `tokens.json` | Design tooling, docs, third parties |

Adding a seventh output (Tailwind preset, Android, iOS, Figma) must require a
new *formatter* only — never a change to the source token files. That is the
extensibility test for the pipeline.

## 5. CSS custom properties as the primary mechanism

```css
/* Bad — invisible to theming, undiscoverable, unverifiable */
.ds-card { color: #35383e; padding: 16px; }

/* Good */
.ds-card {
  color: var(--ds-color-text-primary);
  padding: var(--ds-space-4);
}
```

Custom properties are chosen over Sass variables or JS theme objects because
they are the only mechanism that is simultaneously: framework-neutral,
runtime-themeable without re-render, inheritable (so scoped themes work),
DevTools-inspectable, and free of a runtime library.

## 6. Theming contract

- Themes reassign **semantic** tokens only.
- Themes must be **complete**: every semantic token defined in the base theme
  must be defined in every theme. CI enforces this.
- Themes must **not** contain component selectors.
- Primitive tokens are theme-invariant. `color.brand.700` is the same hex in
  every theme; what changes is which semantic role points at it.

Shipping in Phase 1: `light`, `dark`. Architected for: `high-contrast`, and
per-brand themes.

## 7. Validation

The token pipeline validates before it emits:

| Check | Fails when |
|---|---|
| Schema | A token is missing `$value`/`$type` or nests illegally |
| References | `{color.brand.750}` does not resolve; a cycle exists |
| Naming | A token violates the naming grammar |
| Duplicates | Two primitives hold the same value in the same family |
| Layering | A component token references a primitive directly, skipping semantics |
| Theme completeness | A theme omits a semantic token |
| Contrast | A documented text/background semantic pair falls below its WCAG target |

The contrast check is the unusual one and the most valuable: it makes an
accessibility regression a **build failure** rather than an audit finding.

## 8. Anti-patterns

| Anti-pattern | Instead |
|---|---|
| `--ds-color-blue-500` used in a component | Use a semantic token; add one if none fits |
| `color.button.blue` | `color.action.primary.background` |
| A theme overriding `.ds-button` | Override the semantic token the button reads |
| A new token created "for now" | Search first; reuse; justify (see governance) |
| Hand-editing `tokens.css` | Edit the JSON source and rebuild |
| Per-framework token copies | Adapters import `@ds/tokens` |
