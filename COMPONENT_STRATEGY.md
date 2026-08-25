# Component Strategy

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Detail: [Contract template](docs/components/CONTRACT_TEMPLATE.md) ·
[Inventory & parity](docs/components/INVENTORY.md) ·
[Exemplar spec: Button](docs/components/specs/button.md) ·
[Governance](docs/governance/COMPONENT_GOVERNANCE.md) ·
[Quality gates](docs/governance/QUALITY_GATES.md)

## 1. What a component is, in this system

A component is **four artefacts**, not one:

```text
1. Specification   docs/components/specs/<name>.md   — the source of truth
2. Appearance      packages/styles/src/components/   — CSS, token-driven
3. Behaviour       packages/core/src/<name>/         — headless TS (only if interactive)
4. Bindings        packages/{react,angular,vue}/     — thin, no design decisions
```

The specification is written and reviewed **before** any code. If the spec and
the code disagree, the spec is right and the code is a bug.

## 2. Foundations before components

Ship these first; every component is composed from them.

| Primitive | Purpose |
|---|---|
| `Box` | The single styling escape hatch — token-constrained padding, background, border, radius |
| `Stack` | Vertical rhythm with a token gap |
| `Inline` | Horizontal flow with wrapping and a token gap |
| `Grid` | Column layout, responsive and container-aware |
| `Container` | Max-width page shell with responsive gutters |
| `Text` / `Heading` | Type scale, weight, colour, truncation |
| `Icon` | Sizing, `currentColor`, decorative vs. meaningful |
| `Divider` | Semantic (`<hr>`) or decorative separation |
| `VisuallyHidden` | Screen-reader-only content |
| `FocusRing` | One focus indicator implementation for the whole system |
| `Spacer` | Explicit space where `Stack`/`Inline` do not apply |

**Constraint (Principle 5):** these primitives accept token values only —
`gap="4"`, never `gap="17px"`. They are not a CSS-property-per-prop API. If we
find ourselves adding `Box` props for every CSS property, the design is wrong.

`FocusRing` as a shared primitive is deliberate: a single focus indicator, one
place to fix, one place to verify against WCAG 2.2 SC 2.4.11/2.4.13.

## 3. Build order

Complexity order, so that each tier's lessons are absorbed before the next.

**Tier 1 — Basic** (mostly CSS-only, no behaviour package)
`Button` · `IconButton` · `Link` · `Badge` · `Tag` · `Avatar` · `Divider` · `Spinner`

**Tier 2 — Form**
`Input` · `Textarea` · `Select` · `Checkbox` · `Radio` · `Switch` · `Slider` ·
`FileUpload` · `PasswordInput` · `DatePicker`

**Tier 3 — Navigation**
`Breadcrumb` · `Tabs` · `Pagination` · `Stepper` · `Navigation` · `Menu` · `Dropdown`

**Tier 4 — Feedback**
`Alert` · `Toast` · `Tooltip` · `Popover` · `Dialog` · `Drawer` · `Progress` · `Skeleton`

**Tier 5 — Data display**
`Card` · `List` · `Table` · `Accordion` · `Timeline` · `Tree` · `DataGrid`

We do **not** build all of these. Phase 2 ships eight Tier 1 components; each
later tier is scheduled on demonstrated demand. See [ROADMAP.md](ROADMAP.md).

Tier 2 is prioritised over Tier 3 and 4 because this repository's first
consumer is a forms product. That is a real, stated need — not a guess.

## 4. Component contract

Every component documents all sixteen sections of the
[contract template](docs/components/CONTRACT_TEMPLATE.md):

```text
Purpose · Anatomy · Variants · Sizes · States · Properties · Events ·
Slots/Content · Keyboard behaviour · Accessibility · Responsive behaviour ·
Theming · Tokens consumed · Examples · Do · Don't
```

A section may say "Not applicable" with a reason. It may not be omitted.

## 5. States

Declare only the states that genuinely apply:

`default` · `hover` · `focus-visible` · `active` · `selected` · `disabled` ·
`readonly` · `loading` · `error` · `success` · `expanded` · `collapsed`

Rules:

- `hover` never conveys information that is unavailable without a pointer.
- Focus styling uses `:focus-visible`, and the indicator is never removed.
- `disabled` is not a substitute for explanation — pair it with a reason nearby.
- `loading` must announce itself (`aria-busy` / live region), not merely spin.
- `error` is never colour-only: icon + message + programmatic association.
- `readonly` stays focusable and readable; `disabled` does not.

## 6. API design

Preferred vocabulary, identical in all frameworks:

```text
variant   size   disabled   loading   label   icon   name   value   onChange
```

Rules:

1. **Prefer composition over configuration.** `<Button><Icon name="save"/>Save</Button>`
   beats `icon`, `iconPosition`, `iconGap`, `iconOnly`.
2. **`variant` names intent, never appearance.** `variant="danger"`, never
   `variant="red"` — appearance changes per theme, intent does not.
3. **Sizes come from one scale:** `sm` · `md` · `lg`, `md` default.
4. **Booleans are non-negated.** `disabled`, never `notDisabled`/`enabled=false`.
5. **Events are past-tense-neutral and identical across adapters:** `change`,
   `input`, `open`, `close`, `select`, `dismiss`.
6. **No layout props.** A component never sets its own outer margin; the caller
   composes with `Stack`/`Inline` (Principle 6).
7. **Pass through the rest.** Unknown attributes land on the root element so
   consumers can add `data-*`, `aria-*`, `id` without an API change.
8. **Strongly typed.** Contract types live in `@ds/core` and are re-exported by
   every adapter, so a prop cannot drift between frameworks.

### Framework-idiomatic where it must be

Identical *semantics*, idiomatic *plumbing*:

| Concept | Core / HTML | React | Angular | Vue |
|---|---|---|---|---|
| Set a prop | attribute | `variant="primary"` | `variant="primary"` | `variant="primary"` |
| Boolean prop | attribute present | `disabled` | `[disabled]="true"` | `:disabled="true"` |
| Event | DOM event | `onChange` | `(change)` | `@change` |
| Content | children | `children` | `<ng-content>` | slot |

The prop *names* never change. Only the binding syntax does.

## 7. Parity

A component is not "done" when React ships. The
[parity matrix](docs/components/INVENTORY.md#parity-matrix) tracks
Spec / CSS / Core / React / Angular / Vue per component, and CI publishes it on
every build. Divergence is visible by default rather than discovered later.

Where a framework legitimately cannot reach parity, that fact is recorded in the
matrix with a reason — an explicit gap, never a silent one.

## 8. Lifecycle

```text
Proposal → Design → Specification → Development → Accessibility Review →
Testing → Documentation → Release → Maintenance
```

A component enters the stable library only after clearing all
[quality gates](docs/governance/QUALITY_GATES.md). Until then it ships as
`experimental` and says so in its docs and its release notes.
