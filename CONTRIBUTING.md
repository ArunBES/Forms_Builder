# Contributing to the Design System

Status: **Proposed** — pending team approval (Phase 0, Discovery).

> **Phase 0 notice.** The system is in Discovery. No implementation packages
> exist yet and none should be created until the architecture is approved.
> Contributions right now are reviews of, and amendments to, the documents in
> this repository.

## 1. Before you write anything

Work through this in order. Most proposals stop at step 3, which is a success.

1. **Understand the requirement.** What user problem, in which product?
2. **Inspect the current architecture.** Read [ARCHITECTURE.md](ARCHITECTURE.md)
   and the relevant ADRs.
3. **Check whether it already exists.** Search tokens, components and patterns.
   The best contribution is usually a composition of existing parts.
4. **Identify dependencies.** Which layers does this touch? Anything upward is a
   red flag.
5. **Reuse first.** Existing semantic token before a new one; existing component
   before a new one; composition before configuration.
6. **Propose the smallest maintainable solution.**
7. **Implement incrementally.** Spec → CSS/core → one adapter → remaining adapters.
8. **Validate.** Lint, tests, a11y, contrast, parity, bundle budget.
9. **Document the decision** if it is architecturally significant (write an ADR).

Never make large uncontrolled changes. A pull request that changes tokens,
components and adapters at once cannot be reviewed properly and will be asked to
split.

## 2. Contribution types

| Type | Path |
|---|---|
| New token | [Token governance](docs/governance/TOKEN_GOVERNANCE.md) |
| New component | [Component governance](docs/governance/COMPONENT_GOVERNANCE.md) |
| New icon | [Iconography](docs/design/ICONOGRAPHY.md) — request, review, then add |
| Bug fix | Issue → PR with a regression test |
| Architectural change | ADR first, discussion, then implementation |
| Documentation | PR directly |

## 3. Definition of Done

No contribution is done without all of these:

```text
✓ Specification updated (the spec is the source of truth)
✓ Tokens used — no hardcoded design values
✓ Responsive behaviour verified
✓ Accessibility verified (automated + keyboard + screen reader)
✓ Unit and contract tests passing
✓ Documentation and examples updated
✓ Light and dark themes verified
✓ API documented and typed
✓ Parity matrix updated
✓ Changeset added
```

The full definitions live in [quality gates](docs/governance/QUALITY_GATES.md).

## 4. Rules that reviewers enforce

- **No hardcoded design values.** Colours, spacing, typography, radii, shadows
  and durations come from tokens. If a raw value is genuinely required, it needs
  a comment explaining why and a reviewer's explicit agreement.
- **No upward dependencies.** `@ds/core` never imports a framework. Adapters
  never import each other.
- **No visual decisions in adapters.** If a PR adds CSS to `@ds/react`, it is
  wrong by construction.
- **No `!important`** in component CSS.
- **No new public API without a spec change.**
- **No generated file edited by hand.**
- **No component reaching `stable` without its gates.**

## 5. Commits and branches

- Conventional Commits: `feat(button): add loading state`,
  `fix(tokens): correct dark surface contrast`, `docs(architecture): add ADR-0007`.
- Scope is the package or doc area.
- Breaking changes: `!` plus a `BREAKING CHANGE:` footer, plus a major changeset,
  plus a migration note.
- Branch from the default branch; keep PRs to one concern.

## 6. Changesets

Every user-visible change carries a changeset stating the affected packages and
bump level. See [versioning](docs/governance/VERSIONING.md).

## 7. Reviews

| Change | Required reviewers |
|---|---|
| Token addition/change | Design System Core + Design |
| New component | Core + Design + Accessibility |
| Accessibility-affecting change | Accessibility reviewer |
| Architecture / ADR | Core team consensus |
| Docs only | One maintainer |

## 8. Amending Phase 0 documents

Open a PR against the document, state which decision you are changing and why,
and link any ADR it affects. If it changes a decision already recorded in an
ADR, supersede that ADR with a new one rather than editing history — the
rejected alternatives are the valuable part of the record.
