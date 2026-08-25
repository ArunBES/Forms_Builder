# Component Governance

Status: **Proposed** (Phase 0).

## Lifecycle

```text
Proposal → Design → Specification → Development → Accessibility Review →
Testing → Documentation → Release → Maintenance
                                              ↓
                                     Deprecation → Removal
```

| Stage | Output | Exit criteria |
|---|---|---|
| **Proposal** | Request issue | Real consumer need; not solvable by composing existing components |
| **Design** | Visual design, states, tokens used | Design + Core sign-off; every state designed |
| **Specification** | Spec from the [contract template](../components/CONTRACT_TEMPLATE.md) | All 16 sections; a11y section reviewed by Accessibility |
| **Development** | CSS, core behaviour, one adapter | Matches spec; no hardcoded values; boundary lint clean |
| **Accessibility Review** | Signed checklist | Automated **and** keyboard **and** screen reader verified |
| **Testing** | Unit, a11y, visual, contract tests | Coverage of every documented state and key |
| **Documentation** | Storybook stories + docs page | Every variant, size, state, theme |
| **Release** | Changeset, published | All [quality gates](QUALITY_GATES.md) met |
| **Maintenance** | — | Owner assigned |

## Proposal

```markdown
**Component:**
**Problem:**                       (a user problem, not "we don't have one")
**Consumers:**                     (products that need it, today)
**Can it be composed from existing components?**   ← reviewers start here
**Prior art:**                     (how other systems solve it, and what we'd do differently)
**Complexity:**                    (a11y burden, behaviour, state)
**Tier:**                          1–5
```

The composition question rejects most proposals, correctly. A "SearchInput" is
usually an `Input` with an icon and a clear button — a **pattern**, documented as
one, not a new component with its own API, tests and parity obligations across
three frameworks.

## Status labels

| Status | Meaning | Guarantee |
|---|---|---|
| `Proposed` | Accepted, not built | None |
| `In development` | Being built | None; do not use |
| `Experimental` | Usable, API may change | Breaking changes in **minor** versions, announced |
| `Stable` | All gates met | Semver; breaking changes only at major |
| `Deprecated` | Scheduled for removal | Supported until removal; replacement documented |

A component **must not** be labelled `Stable` without clearing every gate.
`Stable` is a promise to consumers, not a progress marker.

## Parity requirement

A component is `Stable` only when Spec, CSS and **all applicable adapters** are
complete. React-only means `Experimental`, however polished the React version
is. This rule is the entire defence against the system becoming "a React library
with two afterthoughts" — see the [parity matrix](../components/INVENTORY.md).

## Deprecation

1. Mark `Deprecated`; document the replacement and a migration path.
2. Emit a console warning in development builds (never in production).
3. Support for at least one full major cycle.
4. Remove only at a major version, with a migration guide.

Support deprecation over sudden removal wherever practical. A removal that
breaks a consumer's build with no warning costs more trust than the maintenance
of the deprecated component ever cost us.

## Ownership

Every `Stable` component has a named owner responsible for bugs, a11y
regressions, parity, and its documentation. An unowned component is a liability;
if no owner can be found, that is evidence it should be deprecated.

## Contributing a component from a product team

Welcome, and subject to the same lifecycle. The common failure is a component
built for one product's needs and generalised afterwards. So: spec first,
reviewed by Core, **before** implementation. A component that arrives fully
built and then asks for approval will usually need rewriting, which wastes the
contributor's work — the spec-first rule protects contributors more than it
protects the system.
