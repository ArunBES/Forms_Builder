# Versioning

Status: **Proposed** (Phase 0). Tooling: Changesets ([ADR-0005](../architecture/adr/0005-monorepo-and-tooling.md)).

## Scheme

Semantic Versioning, **independently per package**. `@ds/tokens` and
`@ds/react` version separately, because a token patch should not force a version
bump on every adapter.

| Bump | Means |
|---|---|
| **MAJOR** | Breaking change — consumer action required |
| **MINOR** | Additive, backwards compatible |
| **PATCH** | Bug fix, no API or intended-visual change |

## What counts as breaking

Not obvious for a design system, so it is written down:

| Change | Bump | Reasoning |
|---|---|---|
| Remove or rename a prop | major | Consumer code stops compiling |
| Change a prop's default | major | Appearance changes with no consumer action |
| Remove a token | major | Consumer CSS silently loses a value |
| Rename a token | major | Same, plus the alias must be maintained |
| Change a token value, contrast still passing | minor | Intended visual evolution |
| Change a token value, contrast now failing | **major** | An accessibility regression is a breaking change |
| Change required DOM structure | major | Consumer CSS and tests target it |
| Rename a public CSS class | major | Same |
| Change an **internal** (`ds-_*`) class | patch | Documented as private |
| Add a prop with a safe default | minor | Additive |
| Add a component or token | minor | Additive |
| Add a theme or output format | minor | Additive |
| Fix a bug so behaviour matches its spec | patch | The spec was always the contract |
| Fix a bug consumers depended on | minor, documented | Honest about the practical impact |

Two entries carry the real weight. **"Contrast now failing" is major** — an
accessibility regression is breaking by definition, which is what makes
Principle 1 real rather than decorative. And **"a bug consumers depended on"** is
not treated as a patch, because from the consumer's seat the distinction between
a bug fix and a breaking change is invisible.

## Experimental packages

`0.x` and `Experimental` components may break in minor versions. That is the
deal, and it is stated in their docs, their types and their release notes.
Nothing reaches `1.0.0` until its quality gates are met.

## Changesets

Every user-visible change carries a changeset:

```markdown
---
"@ds/tokens": minor
"@ds/styles": patch
---

Add `color.feedback.info.*` semantic tokens for the Alert component.
```

Changesets generate `CHANGELOG.md` per package, so the changelog is a byproduct
of the work rather than an archaeology exercise at release time.

## Changelog

Per package, Keep-a-Changelog shaped: `Added` · `Changed` · `Deprecated` ·
`Removed` · `Fixed` · `Security`. Every breaking change links to a migration
note. Visual changes are called out explicitly even when non-breaking — a
consumer who ships a minor bump deserves to know their buttons will look
different.

## Release cadence

- **Patch:** as needed.
- **Minor:** roughly every two weeks, batched.
- **Major:** rare and planned, with a migration guide and a deprecation period
  that ran for at least one full major cycle.

## Support policy

The current major receives fixes; the previous major receives security and
critical accessibility fixes for six months after the new major ships.
Accessibility fixes are explicitly in scope for the previous major — a consumer
who cannot upgrade immediately should not be stuck shipping an a11y defect.
