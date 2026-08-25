# Design Principles

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Owner: Design System Core Team.

These principles are the tie-breakers. When two implementations are both
defensible, the one that better satisfies the higher-ranked principle wins.
Every non-obvious visual or API decision in this system must be traceable to a
principle below, or to an [ADR](docs/architecture/adr/).

## Ranking

Principles conflict in practice. This system resolves conflicts in this order:

```text
1. Accessibility
2. Predictability
3. Consistency
4. Clarity
5. Simplicity
6. Reusability
7. Responsiveness
8. Scalability
9. Performance
10. Maintainability
```

Accessibility outranks everything because an inaccessible component is not a
working component. Performance ranks below consistency because the failure mode
of a slightly larger stylesheet is measurable and bounded, while the failure
mode of an inconsistent system is unbounded and paid by every consumer forever.
This ranking is itself a decision open to review.

---

## 1. Accessibility

**A component ships accessible or it does not ship.**

WCAG 2.2 Level AA is the floor, not the goal. Accessibility is not a variant, a
prop, or a later phase — it is part of the component's definition.

- Semantic HTML first; ARIA only where HTML has no equivalent.
- Never communicate meaning through colour alone — pair colour with an icon,
  text, or shape.
- Every interactive element is reachable, operable, and visible via keyboard.
- Contrast targets are verified by tooling, not by eye.

*Rationale:* Retrofitted accessibility is between 5x and 100x more expensive
than designed-in accessibility, and it usually stays partial. The cost of
enforcing it at authoring time is one review; the cost of skipping it is
recurring.

*Enforced by:* automated axe checks in CI, keyboard test per component,
contrast validation in the token pipeline, an accessibility review gate in the
component lifecycle.

## 2. Predictability

**The same prop means the same thing everywhere, in every framework.**

`size="md"` produces the same dimensions on a Button as on an Input. `variant`
always names an intent, never a colour. `disabled` always removes the control
from the tab order and always suppresses events.

- Identical prop names, values, and semantics across Core, React, Angular, Vue.
- No framework-specific escape hatches that change visual behaviour.
- No surprising defaults: if a value must be chosen, the safest choice wins.

*Rationale:* A design system's real product is a reduction in the number of
decisions a consumer must make. Every inconsistency in naming hands one of
those decisions back.

*Enforced by:* the component parity matrix, shared TypeScript contract types,
and cross-adapter contract tests.

## 3. Consistency

**One definition, many outputs.**

Colour, type, spacing, radius, elevation, motion, breakpoints, icons and
component specifications each have exactly one source of truth. Everything else
is generated from it.

- No hand-maintained copies of token values in framework packages.
- No independent visual implementation per framework.
- Documentation reads from the same source as the code.

*Rationale:* Duplication does not fail loudly; it drifts quietly and is
discovered by users, not by tests.

*Enforced by:* the token pipeline (generated files are build artefacts, not
edited), a CI check that generated output matches its source, and ADR-0001.

## 4. Clarity

**The interface should explain itself before it needs documentation.**

- Labels over icons alone. Icon-only controls always carry an accessible name.
- One primary action per view; hierarchy expressed through weight and colour,
  not through decoration.
- Error messages state what happened, where, and what to do next.
- Empty, loading, and error states are designed, not accidental.

*Rationale:* Ambiguity is paid for in support load and user error rate, which
are far more expensive than the space a clear label occupies.

## 5. Simplicity

**Prefer the smallest API that solves the real case.**

- Add a prop only when a real consumer need exists — not for symmetry.
- Prefer composition (`<Button><Icon/>Label</Button>`) over configuration
  (`iconPosition`, `iconSpacing`, `iconVariant`).
- Do not create a component token when a semantic token already fits.
- Do not create a primitive for every CSS property.

*Rationale:* Every prop is a permanent maintenance and testing obligation and a
combinatorial multiplier on visual states. APIs are easy to widen and nearly
impossible to narrow.

*Enforced by:* API review in the component lifecycle; the token governance
"search before create" rule.

## 6. Reusability

**Build for the second and third consumer, not just the first.**

- Components must not encode application-specific business logic.
- Components must not assume routing, data fetching, or state management.
- Layout is the caller's responsibility; components do not set their own outer
  margins.

*Rationale:* A component that carries its first consumer's assumptions gets
forked by its second consumer, and the system loses its purpose.

## 7. Responsiveness

**Fluid by default; breakpoints only when layout must genuinely change.**

- Components size to their container, not to the viewport.
- Prefer intrinsic sizing, CSS Grid, Flexbox and container queries over media
  queries.
- Four breakpoint ranges only — mobile, tablet, desktop, large desktop.
- Touch targets meet at least 24x24 CSS px (WCAG 2.2 SC 2.5.8); interactive
  controls target 44x44 px where layout allows.

*Rationale:* Viewport-based components break inside sidebars, split panes, and
modals. Container-relative components do not.

## 8. Scalability

**The architecture must survive more themes, more frameworks, and more teams.**

- Themes override semantic tokens only, never component styles.
- Adding a framework must not require touching the core.
- Adding a brand must not require a component change.

*Rationale:* The predictable growth vectors are known now. Designing for them
costs little today and is prohibitive to retrofit.

## 9. Performance

**Cheap by default at runtime.**

- Styling is static CSS; no runtime style computation, no CSS-in-JS runtime.
- Theming happens through CSS custom property reassignment — no re-render.
- Icons and components are individually importable and tree-shakeable.
- Motion is limited to `transform` and `opacity` wherever possible.

*Rationale:* A design system sits on the critical rendering path of every
consuming application. Its costs are multiplied by every product that adopts it.

*Enforced by:* per-package bundle size budgets in CI.

## 10. Maintainability

**Optimise for the reader and for change.**

- Every significant decision is recorded as an ADR with its rejected
  alternatives.
- Deprecate before removing; removal only at a major version.
- Generated artefacts are never edited by hand.
- Tests describe the contract, not the implementation.

*Rationale:* This system will outlive the tenure of the people who start it.

---

## Anti-principles

Things this system explicitly will **not** do:

| We will not | Because |
|---|---|
| Match a specific third-party design language (Material, Bootstrap, Fluent) | It imports decisions we cannot change and cannot justify locally |
| Ship a framework-specific visual implementation | It guarantees divergence (Principle 3) |
| Add a prop because "a consumer might want it" | Speculative API is permanent cost for hypothetical benefit |
| Use `!important` in component CSS | It removes the consumer's last escape hatch |
| Hardcode a design value without a recorded reason | It becomes undiscoverable drift (see §33 of the brief) |
| Let a component reach stable status without its quality gates | Stable is a promise to consumers, not a label |
