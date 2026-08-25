# Repository Structure

Status: **Proposed** (Phase 0). Decision: [ADR-0005](adr/0005-monorepo-and-tooling.md).

## Proposed layout

```text
design-system/
├── packages/
│   ├── tokens/          @ds/tokens    DTCG source + build pipeline
│   ├── styles/          @ds/styles    CSS: reset, base, themes, components
│   ├── core/            @ds/core      Framework-free behaviour + contract types
│   ├── icons/           @ds/icons     SVG source + build
│   ├── react/           @ds/react     React adapter
│   ├── angular/         @ds/angular   Angular adapter
│   └── vue/             @ds/vue       Vue adapter
│
├── docs/                Architecture, design, tokens, components, governance
├── storybook/           Composition portal
├── tests/               Cross-package contract, a11y and integration tests
├── scripts/             Build, validation, release tooling
├── .changeset/
├── DESIGN_PRINCIPLES.md ARCHITECTURE.md TOKEN_STRATEGY.md
├── COMPONENT_STRATEGY.md ACCESSIBILITY.md CONTRIBUTING.md ROADMAP.md
├── CLAUDE.md            Rules for AI-assisted contributions
└── package.json
```

**Seven packages, created in roadmap order — not up front.** An empty package is
a maintenance obligation with no consumer. Phase 1 creates two (`tokens`,
`styles`); the rest appear when the roadmap reaches them.

Notably absent: a `utils` package. Shared utilities live in `@ds/core` until
there is a demonstrated reason to split them — a `utils` package created early
becomes a junk drawer that everything depends on and nobody owns.

## Package responsibilities

| Package | Owns | Must never |
|---|---|---|
| `@ds/tokens` | Token source and generated outputs | Depend on any other DS package |
| `@ds/styles` | All CSS; the visual source of truth | Contain JavaScript |
| `@ds/core` | Behaviour, contract types, a11y utilities | Import React, Angular or Vue |
| `@ds/icons` | SVG source, optimisation, metadata | Contain colour values |
| `@ds/react\|angular\|vue` | Framework bindings | Contain CSS or design decisions |

The "must never" column is enforced by import-boundary lint rules, not by
convention. It is the architecture's immune system.

## Relationship to this repository

This repository currently contains the **Forms Builder** application (Next.js 14,
React 18, Tailwind) at its root. Two viable arrangements:

| Option | Shape | Trade-off |
|---|---|---|
| **A. Same repo** | Add `packages/` alongside the app; the app becomes `apps/forms-builder` | Atomic changes across DS and its first consumer; fastest feedback; but couples the DS release cycle to one product's repo |
| **B. Separate repo** | Design system in its own repository; Forms Builder consumes it as a dependency | Clean separation and independent releases; but every DS change becomes a publish-and-bump cycle during the phase when iteration speed matters most |

**Recommendation: A during Phases 1–3, then extract to B.** The early phases
need the tight loop of changing a token and immediately seeing it in a real
product; the later phases need the discipline of versioned consumption. Extract
once the API has stopped moving — the extraction is cheap while the monorepo
boundaries are already correct, and it is exactly what those boundaries are for.

**This is the one structural question this proposal does not settle**, because it
depends on team and release-process facts that belong to the reviewers rather
than to the architecture. Everything else in Phase 0 is a recommendation with a
rationale; this one needs a decision.

## Where Phase 1 put it, pending that decision

The design system lives in **`design-system/`** as a self-contained pnpm
workspace:

```text
Forms_Builder/
├── app/ components/ lib/     the existing Next.js app, untouched, still on npm
├── docs/                     architecture, design, tokens, governance
└── design-system/
    ├── pnpm-workspace.yaml
    ├── turbo.json
    └── packages/tokens/      @ds/tokens
```

This was chosen because it keeps all three options cheap and risks nothing:
the Forms Builder app is not moved, its npm lockfile is not disturbed, and
nothing inside `design-system/` depends on its own path. Hoisting to the
repository root (Option A) is a `git mv` plus a workspace glob; extracting to
its own repository (Option B) is a `git filter-repo`.

It is a placement, not an answer. The question above still needs a decision.
