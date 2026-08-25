# ADR-0005: Monorepo and tooling

- **Status:** Proposed
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team

## Context

Tokens, styles, core, icons and three adapters must version and release
coherently. A change to a token should be provably propagated to everything that
depends on it, in one commit and one CI run. Tools should be chosen because a
requirement demands them (§30), not collected.

## Decision

| Concern | Choice | Why |
|---|---|---|
| Repository | **Monorepo, pnpm workspaces** | Atomic cross-package changes; one CI run proves token → component → adapter consistency |
| Package manager | **pnpm** | Strict `node_modules` prevents phantom dependencies — critical when the rule "core must not import React" has to be mechanically true; fast, disk-efficient |
| Task runner | **Turborepo** | Task graph + caching, minimal configuration. Nx was rejected as more framework opinion than we need |
| Language | **TypeScript** (strict) | Contract types are the mechanism that keeps adapter APIs identical |
| Bundler | **tsup / esbuild** for TS packages; plain CSS copy for styles | Fast, ESM-first, minimal config |
| Unit tests | **Vitest** | Fast, ESM-native, one runner across packages |
| Browser/e2e/a11y | **Playwright** + `@axe-core/playwright` | Real browsers; keyboard and focus behaviour cannot be trusted in jsdom |
| Visual regression | **Playwright screenshots**, deferred to Phase 2 | Avoids a paid service until the component set justifies one |
| Tokens | **Style Dictionary v4** | See ADR-0002 |
| Docs | **Storybook 8** | See ADR-0006 |
| Lint | **ESLint** (+ import boundaries) and **Stylelint** | Boundary rules are how the architecture defends itself |
| Format | **Prettier** | Ends formatting debate |
| Versioning | **Changesets** | Independent semver per package, generated changelogs, designed for monorepos |
| CI | **GitHub Actions** | The repository is on GitHub |

Import-boundary lint rules are load-bearing, not hygiene: they are what stops
`@ds/core` acquiring a framework dependency and turning the architecture into a
claim rather than a fact.

## Consequences

**Positive**

- One PR can change a token and prove every adapter still passes.
- Cached task graph keeps CI fast as package count grows.
- Boundary violations fail at lint time, before review.

**Negative**

- A monorepo has a higher setup cost than a single package, and contributors
  must learn workspace commands. Justified by seven interdependent packages.
- pnpm's strictness surfaces missing dependencies that other managers hide —
  briefly painful, permanently correct.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| **Polyrepo (one repo per package)** | Cross-package changes need coordinated releases; drift becomes the default |
| **Single package** | Forces consumers to install React, Angular *and* Vue peers. Absurd at three frameworks |
| **npm / Yarn workspaces** | Workable; pnpm's strict resolution is the deciding factor given the "no framework in core" rule |
| **Nx** | Powerful, but heavier and more opinionated than a token-and-CSS-centric system needs |
| **Lerna** | Largely superseded by pnpm + Changesets for this shape of project |
| **Jest** | Slower ESM story than Vitest for a greenfield TS/ESM codebase |
| **jsdom for a11y tests** | Cannot faithfully evaluate focus, `:focus-visible`, or computed contrast — the exact things we most need to test |
| **Chromatic / Percy** | Reconsider in Phase 2 when component count justifies the cost |

## Revisit when

- Build times exceed ~10 minutes cached → re-evaluate the task runner.
- Visual review volume outgrows Playwright screenshots → evaluate a hosted service.
