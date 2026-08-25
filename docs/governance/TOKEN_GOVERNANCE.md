# Token Governance

Status: **Proposed** (Phase 0).

Tokens are the system's shared vocabulary. A vocabulary that anyone can extend
at will stops being shared. **Developers do not create tokens ad hoc.**

## Before creating a token

```text
1. Search existing tokens.                    → found one? use it. Done.
2. Can an existing SEMANTIC token be reused?  → yes? use it. Done.
3. Is this genuinely a new role in the system?→ no? stop.
4. Which level does it belong to?             → primitive / semantic / component
5. Open a token request with justification.
```

Most requests end at step 1 or 2. That is the process succeeding, not failing.

The most common failure mode is not a missing token — it is a developer who
could not *find* the existing one. Search failures are treated as documentation
bugs and fixed, rather than resolved by adding a duplicate.

## Token request

```markdown
**Proposed name:**       (must satisfy docs/tokens/NAMING.md)
**Level:**               primitive | semantic | component
**Value / reference:**
**Problem it solves:**
**Existing tokens considered and why they don't fit:**   ← the part reviewers read first
**Consumers needing it:**   (a real one, not a hypothetical)
**Themes affected:**        (every theme must define it)
```

## Approval

| Level | Approvers | Bar |
|---|---|---|
| Primitive | Core + Design | Very high. New primitives change the palette's shape |
| Semantic | Core + Design | High. This is the shared vocabulary every component reads |
| Component | Core | Moderate. Bounded blast radius, but still public API |

Adding a **primitive** is nearly always wrong: the ramps are generated, so a new
step means the generation rule changed — which is a design language decision, not
a token request.

## Ownership

| Area | Owner |
|---|---|
| Primitive colour, type, spacing scales | Design + Core (joint) |
| Semantic mapping | Core, with Design review |
| Component tokens | Component owner, Core review |
| Naming grammar and pipeline | Core |
| Contrast targets | Accessibility |

## Change classes

| Change | Semver | Notes |
|---|---|---|
| Add a token | **minor** | Must be added to every theme in the same PR |
| Change a token's value | **minor** if visual-only; **major** if it breaks contrast or layout | Contrast validation decides this, not opinion |
| Rename a token | **major** | Old name kept as a deprecated alias for one major cycle |
| Remove a token | **major** | Only after a full deprecation cycle |
| Add a theme | **minor** | Additive |
| Add an output format | **minor** | Additive |

## Deprecation

1. Mark `$deprecated` with `ds.replacement` and `ds.removeIn` metadata.
2. Pipeline emits a build warning naming every usage found.
3. Documentation shows the replacement.
4. Ships as a deprecated alias for at least one minor release, and at least
   one major cycle before removal.
5. Removed only at a major version, listed in the changelog and migration guide.

**A token's value is never silently repointed.** Changing what a name means
without changing the name is the fastest way to lose consumer trust: the product
changes appearance, nobody asked for it, and nothing in the diff explains it.
Deprecate and alias instead.

## Enforcement

Governance that relies on discipline decays. These are mechanical:

| Rule | Enforced by |
|---|---|
| Naming grammar | Pipeline validator (build failure) |
| No duplicate primitive values | Pipeline validator |
| No level skipping | Pipeline validator |
| Theme completeness | Pipeline validator |
| Contrast targets | Pipeline validator |
| No raw values in component CSS | Stylelint (`declaration-property-value-allowed-list`) |
| No primitive tokens in component CSS | Stylelint custom rule |
| Only real tokens in typed props | TypeScript union types from `tokens.ts` |
| Generated artefacts unedited | CI rebuild-and-diff check |

Every rule above fails a build. None of them requires a reviewer to notice.
