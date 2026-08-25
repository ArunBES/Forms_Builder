# Tooling

Status: **Proposed** (Phase 0). Decision: [ADR-0005](adr/0005-monorepo-and-tooling.md),
docs environment: [ADR-0006](adr/0006-documentation-environment.md).

Every tool below is here because a stated requirement demands it. Tools are
adopted, not collected (§30). A tool nobody can name a requirement for is
removed.

| Concern | Tool | The requirement it serves | Alternatives rejected |
|---|---|---|---|
| Repository | Monorepo | Atomic token → component → adapter changes provable in one CI run | Polyrepo (coordinated releases, guaranteed drift) |
| Package manager | **pnpm** | Strict resolution makes "core imports no framework" mechanically true, not aspirational | npm, Yarn (permissive hoisting hides the violation) |
| Task runner | **Turborepo** | Task graph + caching across 7 packages | Nx (heavier, more opinion than needed), raw scripts (no caching) |
| Language | **TypeScript** strict | Shared contract types are how adapter APIs are kept identical | JSDoc (weaker guarantees at package boundaries) |
| Token transform | **Style Dictionary v5** | DTCG input, many outputs, custom formats | Terrazzo (smaller ecosystem), hand-written (no validation) |
| CSS | **Plain CSS + cascade layers** | Must work with a `<link>` tag and no build | Sass (build required), CSS-in-JS (framework-coupled), Tailwind (hard dependency) |
| CSS post-processing | **PostCSS** (autoprefixer, minify only) | Browser support and payload | Anything that invents syntax |
| Bundler | **tsup / esbuild** | Fast ESM + types for small TS packages | Rollup (more config), Webpack (wrong tool) |
| Unit tests | **Vitest** | One fast ESM-native runner across all packages | Jest (slower ESM story for greenfield TS) |
| Browser tests | **Playwright** | Focus, `:focus-visible` and contrast must be measured in a real browser | jsdom (cannot evaluate any of those three) |
| Accessibility | **axe-core** via Playwright + Storybook addon | Automated a11y floor on every PR | Manual only (does not scale), Lighthouse (too coarse) |
| Visual regression | **Playwright screenshots** (Phase 2) | Catch token changes rippling across components | Chromatic/Percy (cost; revisit when volume justifies) |
| Docs | **Storybook 8** | Playground, variants, states, themes, a11y panel, autodocs | Astro islands (closest runner-up — see ADR-0006), Docusaurus (no playground) |
| Lint (JS/TS) | **ESLint** + import boundaries | The boundary rules *are* the architecture | — |
| Lint (CSS) | **Stylelint** + custom rules | Mechanically forbids hardcoded values and primitive tokens in component CSS | Review-only (decays) |
| Format | **Prettier** | Ends formatting debate | — |
| Versioning | **Changesets** | Independent semver per package, generated changelogs | Lerna (superseded), manual (error-prone) |
| CI | **GitHub Actions** | The repository is on GitHub | — |

## The two tools doing the most work

**pnpm + import-boundary lint.** Together they make ADR-0001's central rule —
`@ds/core` depends on no framework — a build failure rather than a code-review
opinion. Without them the architecture degrades quietly, one convenient import
at a time, and nobody notices until Angular support is three months of work.

**The token pipeline's contrast validator.** It converts the most expensive
class of accessibility defect (invisible in review, trivially introduced, found
only in audit) into a failing build.

## Deliberately not adopted

| Not adopted | Why |
|---|---|
| Tailwind (as DS implementation) | Hard dependency for every consumer; contradicts §36. Consuming our tokens *from* Tailwind is supported |
| CSS-in-JS | Framework-coupled, runtime cost, breaks plain HTML |
| A component generator/CLI | Phase 6 — building it now would entrench an unvalidated structure (§31) |
| Figma plugins / token sync | No design tool decision has been made yet |
| Nx | More framework opinion than a token-and-CSS-centric system needs |
| A hosted visual regression service | Revisit in Phase 2 on volume |

## Dependency policy

- Runtime dependencies in published packages: **as close to zero as possible**.
  Every one is inherited by every consuming application.
- `@ds/styles`: no runtime dependencies. It is CSS.
- `@ds/core`: no runtime dependencies.
- Adapters: framework as a **peer** dependency, never a direct one.
- Dev dependencies: liberal — they never reach consumers.

Adding a runtime dependency to a published package requires Core approval and a
recorded justification.
