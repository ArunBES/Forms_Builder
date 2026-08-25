# ADR-0001: Framework-neutral implementation layer

- **Status:** Proposed
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team
- **Supersedes:** —

## Context

The system must serve HTML, CSS, JS, TS, React, Angular, Vue and future
frameworks, and the Design System — not any framework implementation — must be
the source of truth. The core question of the whole architecture: **what is the
thing that all frameworks share?**

Constraints that shape the answer:

- The only existing consumer in this repository is a **Next.js 14 / React 18**
  application (`package.json`), which is server-rendered.
- Angular and Vue consumers are anticipated but do not exist yet.
- Accessibility is Principle 1, so cross-framework accessibility consistency
  outweighs developer convenience in any single framework.
- We cannot verify runtime browser behaviour during Phase 0; the decision must
  not depend on optimistic assumptions about any single API's support.

## Decision

Split a component into three parts and make **two of the three** genuinely
framework-neutral:

| Part | Package | Implementation |
|---|---|---|
| Appearance | `@ds/styles` | Plain CSS, `ds-` classes, reads only CSS custom properties |
| Behaviour | `@ds/core` | Framework-free TypeScript: state machines, focus management, keyboard maps, ARIA derivation, contract types. Operates on DOM refs and plain state; imports no framework. |
| Binding | `@ds/react` / `@ds/angular` / `@ds/vue` | Lifecycle and rendering plumbing only |

**Web Components are an optional distribution target (`@ds/elements`), not the
mandatory substrate.** They may be added in Phase 6 for plain-HTML and CMS
consumers, built on the same `@ds/core` and `@ds/styles`.

The binding layer is deliberately kept too thin to hold a design decision, and
an import-boundary lint rule prevents it from acquiring one.

## Consequences

**Positive**

- Static components (Button, Badge, Card, Alert, form controls) work in plain
  HTML with **zero JavaScript** — the strongest possible proof of neutrality.
- Accessibility behaviour is written once and fixed once for all frameworks.
- SSR works everywhere, because the base case is HTML plus CSS.
- Each framework's adapter is idiomatic, so consumers get real types,
  real events, and no interop friction.
- No hydration cost and no custom-element registry to coordinate.

**Negative**

- Three thin adapters must be maintained instead of one artefact. Mitigated by
  the parity matrix, shared contract types, and cross-adapter contract tests.
- Consumers must include the stylesheet; styles are not encapsulated in a shadow
  root. Mitigated by the `ds-` prefix and cascade layers (ADR-0004).
- Nothing prevents a consumer from overriding our CSS. We consider this a
  feature — a component library the consumer cannot adjust gets forked.

**Neutral**

- The `@ds/elements` option stays open at any time, at low cost, because
  behaviour and appearance already exist independently of any binding.

## Alternatives considered

### A. Web Components as the mandatory implementation layer — **rejected**

The obvious candidate: one implementation, works everywhere natively.

Rejected because, for *this* system's constraints:

1. **SSR and hydration.** The first consumer is server-rendered React 18.
   Server-rendering custom elements well requires Declarative Shadow DOM, and
   support across the frameworks we must serve is uneven. The base case must not
   be the fragile one.
2. **Cross-root ARIA.** `aria-labelledby`, `aria-controls`, `aria-describedby`
   cannot reference elements across a shadow boundary. This directly damages the
   patterns we care most about — label/input association, error message
   association, listbox ownership. The workarounds (slotting light DOM, ARIA
   element reflection where available, duplicating ids) each cost either
   correctness or complexity, in the exact area we ranked first.
3. **Form participation.** Custom form controls need `ElementInternals` to
   participate in forms, adding complexity to the tier the first consumer needs
   most.
4. **React 18 interop.** React 18 sets custom element properties as attributes
   and does not bind custom events declaratively; the ergonomic fix arrived in
   React 19. Our existing consumer is on React 18, so we would ship a wrapper
   layer anyway — which is exactly the adapter layer we are choosing directly.
5. **Styling.** Shadow encapsulation is a real benefit, but CSS custom
   properties pierce shadow roots, so our token architecture works either way.
   The `ds-` prefix plus cascade layers gets most of the isolation benefit
   without the costs above.

None of these is fatal in isolation; together, and given that accessibility
outranks convenience here, they are decisive. This is a *scoped* rejection —
Web Components remain the right tool for plain-HTML consumers, which is why
`@ds/elements` stays on the roadmap rather than being ruled out.

### B. Independent implementations per framework — **rejected**

Fastest to start, idiomatic everywhere. Rejected outright: it guarantees visual
and behavioural divergence, triples accessibility work, and makes "the design
system is the source of truth" false on day one. This is the failure mode the
architecture exists to prevent.

### C. Compile-to-framework (Stencil, Mitosis, Lit + wrappers) — **rejected for now**

One authored source, generated per-framework outputs. Genuinely attractive.
Rejected because it makes the whole system depend on the generator's roadmap and
its accessibility fidelity, generated adapters are harder to debug than thin
handwritten ones, and Stencil's output is itself a custom element, so it inherits
the objections in (A). Revisit if adapter maintenance becomes the dominant cost.

### D. CSS-only, no behaviour package — **rejected**

Ship CSS and specs; let each consumer implement behaviour. Fine through Tier 1,
fails at Dialog and Menu — every consumer would reimplement a focus trap, and
each would get it subtly wrong. That is precisely the cost the system exists to
remove.

## Revisit when

- React 19+ is the floor for all consumers **and** cross-root ARIA has broad
  support → re-evaluate (A) for the whole system, not just `@ds/elements`.
- Adapter maintenance exceeds roughly 25% of system effort → re-evaluate (C).
- A non-framework consumer (CMS, server templates, micro-frontends with mixed
  frameworks) appears → bring `@ds/elements` forward.
