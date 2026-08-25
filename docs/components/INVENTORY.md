# Component Inventory & Parity Matrix

Status: **Proposed** (Phase 0). **Nothing below is implemented.**

## Legend

| Symbol | Meaning |
|---|---|
| ✓ | Implemented and passing all [quality gates](../governance/QUALITY_GATES.md) |
| ◐ | Implemented, experimental — gates not all met |
| – | Not started |
| n/a | Not applicable (e.g. no behaviour package needed) |

Columns: **Spec** (contract) · **CSS** (`@ds/styles`) · **Core** (`@ds/core`
behaviour) · **React** · **Ng** (Angular) · **Vue**.

CI regenerates this matrix on every build. Divergence between frameworks is
visible by default, rather than discovered by a consumer.

## Parity matrix

### Foundations / primitives — *Phase 2* · [reference](PRIMITIVES.md)

Spec and CSS shipped; adapters follow in Phases 3–4.

| Primitive | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Box | ✓ | ✓ | n/a | – | – | – |
| Stack | ✓ | ✓ | n/a | – | – | – |
| Inline | ✓ | ✓ | n/a | – | – | – |
| Grid | ✓ | ✓ | n/a | – | – | – |
| Container | ✓ | ✓ | n/a | – | – | – |
| Text | ✓ | ✓ | n/a | – | – | – |
| Heading | ✓ | ✓ | n/a | – | – | – |
| Icon | ✓ | ✓ | n/a | – | – | – |
| Divider | ✓ | ✓ | n/a | – | – | – |
| VisuallyHidden | ✓ | ✓ | n/a | – | – | – |
| FocusRing | ✓ | ✓ | n/a | – | – | – |
| Spacer | ✓ | ✓ | n/a | – | – | – |

### Tier 1 — Basic · *Phase 2 (CSS/HTML), Phase 3–4 (adapters)*

Spec and CSS shipped and passing all gates. Every one works in plain HTML with
no JavaScript, which is why `Core` reads `n/a` throughout — the strongest
available evidence that the framework-agnostic claim holds.

| Component | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Button | ✓ | ✓ | n/a | – | – | – |
| IconButton | ✓ | ✓ | n/a | – | – | – |
| Link | ✓ | ✓ | n/a | – | – | – |
| Badge | ✓ | ✓ | n/a | – | – | – |
| Tag | ✓ | ✓ | n/a | – | – | – |
| Avatar | ✓ | ✓ | n/a | – | – | – |
| Divider | ✓ | ✓ | n/a | – | – | – |
| Spinner | ✓ | ✓ | n/a | – | – | – |

### Tier 2 — Form · *Phase 3*

| Component | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Input | – | – | n/a | – | – | – |
| Textarea | – | – | – | – | – | – |
| Select | – | – | – | – | – | – |
| Checkbox | – | – | n/a | – | – | – |
| Radio | – | – | – | – | – | – |
| Switch | – | – | n/a | – | – | – |
| FileUpload | – | – | – | – | – | – |
| PasswordInput | – | – | – | – | – | – |
| Slider | – | – | – | – | – | – |
| DatePicker | – | – | – | – | – | – |

`Slider` and `DatePicker` are deliberately deferred past Phase 3 — highest
accessibility cost in the tier (SC 2.5.7 dragging alternatives; full calendar
grid semantics) and no current consumer need.

### Tier 3 — Navigation · *Phase 3*

| Component | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Breadcrumb | ✓ | ✓ | n/a | – | – | – |
| Tabs | – | – | – | – | – | – |
| Pagination | – | – | – | – | – | – |
| Stepper | – | – | – | – | – | – |
| Navigation | ✓ | ✓ | n/a | – | – | – |
| Menu | – | – | – | – | – | – |
| Dropdown | – | – | – | – | – | – |

### Tier 4 — Feedback · *Phase 3*

| Component | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Alert | ✓ | ✓ | n/a | – | – | – |
| Toast | – | – | – | – | – | – |
| Tooltip | – | – | – | – | – | – |
| Popover | – | – | – | – | – | – |
| Dialog | – | – | – | – | – | – |
| Drawer | – | – | – | – | – | – |
| Progress | – | – | n/a | – | – | – |
| Skeleton | – | – | n/a | – | – | – |

### Tier 5 — Data display · *Phase 6* (Card shipped early)

| Component | Spec | CSS | Core | React | Ng | Vue |
|---|---|---|---|---|---|---|
| Card | ✓ | ✓ | n/a | – | – | – |
| List | – | – | n/a | – | – | – |
| Table | – | – | n/a | – | – | – |
| Accordion | – | – | – | – | – | – |
| Timeline | – | – | n/a | – | – | – |
| Tree | – | – | – | – | – | – |
| DataGrid | – | – | – | – | – | – |

## Shipped ahead of tier

`Card`, `Alert`, `Breadcrumb` and `Navigation` shipped in Phase 3 rather than
their nominal tier, because the stated goal is a platform for **all kinds of
application** and these are the components every application needs regardless of
kind. Tier order describes complexity, not priority.

`Core = n/a` on all four: they need no JavaScript. `Dialog`, `Menu`, `Tabs`,
`Toast` and `Tooltip` do, and wait on `@ds/core`.

## Parity rules

1. A component reaches **stable** only when Spec, CSS and all applicable
   adapters are ✓. Shipping React-only leaves it `experimental`.
2. A gap must carry a **recorded reason**, not silence.
3. Cross-adapter contract tests run one spec against all three adapters, so
   parity is asserted by tests rather than by this table.
4. `Core = n/a` means the component needs no JavaScript behaviour — the
   healthiest possible state, and the reason Tier 1 ships before any framework.

## Counts

| Tier | Components | Phase |
|---|---|---|
| Foundations | 12 | 2 |
| Tier 1 | 8 | 2 |
| Tier 2 | 10 | 3 (8 of 10) |
| Tier 3 | 7 | 5 |
| Tier 4 | 8 | 5 |
| Tier 5 | 7 | 6 |
| **Total** | **52** | — |

Fifty-two is the *inventory*, not a commitment. Components are scheduled on
demonstrated need (Principle 5). A component nobody has asked for is a
maintenance liability, not an asset.
