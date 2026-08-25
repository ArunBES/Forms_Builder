# Token Pipeline

Status: **Proposed** (Phase 0). Decision: [ADR-0002](../architecture/adr/0002-canonical-token-format-and-pipeline.md).

## Flow

```text
packages/tokens/src/**.json          DTCG source — the only hand-edited files
              │
              ▼
        [ VALIDATE ]                 fails the build before anything is emitted
              │
              ▼
     Style Dictionary v4
              │
   ┌──────────┼──────────┬───────────┬──────────┬──────────┐
   ▼          ▼          ▼           ▼          ▼          ▼
tokens.css  themes/   _tokens.scss  tokens.ts  tokens.js  tokens.json
            *.css
```

Everything below the source line is a **build artefact**. Artefacts are
committed so that consumers of the repo can read them, and CI fails if a rebuild
produces a diff — which makes hand-editing an artefact impossible to sneak in.

## Validation gates

Validation runs **before** emit, so a broken token set never produces output.

| Gate | Fails when | Why it matters |
|---|---|---|
| **Schema** | Missing `$value`/`$type`, illegal nesting | Catches typos before they become CSS |
| **References** | `{color.brand.750}` unresolved, or a reference cycle | Unresolved refs otherwise emit as literal strings |
| **Naming** | Violates the [naming grammar](NAMING.md) | Naming drift is unrecoverable at scale |
| **Duplicates** | Two primitives in one family share a value | Two names for one colour means two answers to one question |
| **Layering** | Component token → primitive, skipping semantics; or a component CSS file referencing a primitive | The layering rule is the architecture; unenforced, it decays |
| **Theme completeness** | A theme omits any semantic token | Silent inheritance is the worst failure mode |
| **Contrast** | A documented pair misses its WCAG target in any theme | **Turns an accessibility regression into a build failure** |
| **Orphans** | A semantic token no consumer references (warning) | Surfaces dead vocabulary for cleanup |

The contrast gate is the one that repays the pipeline's whole cost. Contrast
errors are invisible in review, trivially introduced by a "small palette tweak",
and expensive to find in an audit. See
[`palette-verification.js`](../design/palette-verification.js) for the Phase 0
prototype of this check.

## Outputs

| File | Format | Consumer |
|---|---|---|
| `tokens.css` | `--ds-*` custom properties on `:root` | **Primary** — every web consumer |
| `themes/light.css`, `themes/dark.css` | Semantic reassignment blocks | Theming |
| `_tokens.scss` | Variables + Sass maps | Sass pipelines |
| `tokens.ts` | `const` object + literal union types | TS consumers, adapters, tests |
| `tokens.js` | ESM object | JS consumers, build tools |
| `tokens.json` | Flat resolved key/value | Design tools, docs, third parties |

`tokens.ts` emits union types (`type SpaceToken = "space.0" | "space.1" | …`)
so a component prop can be typed to accept only real tokens. That is how
"no hardcoded design values" becomes a **compile error** in TypeScript rather
than a code-review opinion.

## Extensibility test

> Adding a new output must require **only a new formatter**.

A Tailwind preset, a Figma sync, an Android XML or an iOS Swift file must each
be a formatter added to the build — never a change to the token source. If a
proposed output requires restructuring the source, the source is wrong or the
output does not belong in this pipeline.

## Commands (Phase 1)

```bash
pnpm --filter @ds/tokens build      # validate then emit
pnpm --filter @ds/tokens validate   # validate only
pnpm --filter @ds/tokens check      # rebuild and fail on any diff (CI)
```
