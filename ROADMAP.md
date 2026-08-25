# Roadmap

Status: **Proposed** — pending team approval (Phase 0, Discovery).

Sequencing rule: **each phase must leave the system in a usable, shippable
state.** No phase exists only to enable the next one.

---

## Phase 0 — Discovery & Architecture  ✅ *approved*

**Goal:** agree the system before building it.

Deliverables (complete, awaiting review):

- Design principles with a conflict ranking
- Layer and package architecture
- Token architecture and pipeline design
- Design language proposal with verified contrast
- Component strategy, contract template, exemplar spec
- Accessibility, testing, governance, versioning
- Six ADRs recording decisions and rejected alternatives

**Exit:** team approves architecture, token strategy, principles, component
strategy, technology choices, repository structure and this roadmap.

**Status: approved.** Implementation began with `@ds/tokens`.

---

## Phase 1 — Token foundation  ✅ *complete*

**Goal:** a single source of truth that produces working CSS.

- ✅ `@ds/tokens`: DTCG JSON primitives, semantics, light + dark themes
- ✅ Style Dictionary v5 build → CSS / SCSS / TS / JS / JSON
- ✅ Validation: schema, references, naming, duplicates, layering, theme
  completeness, **contrast** — plus generated-file drift, CSS name collisions
  and the theme manifest
- ✅ Monorepo skeleton (pnpm + Turborepo + Changesets + CI)
- ✅ `@ds/styles`: cascade layers, reset, base element styles
- ⬜ Docs site skeleton with living foundation pages *(moved to Phase 2, where
  there are components worth documenting in a playground)*

**Exit:** `<link>` the stylesheet, set `data-ds-theme`, and colours/type/spacing
switch. Contrast regressions fail CI. **Both are true today** — `dist/tokens.css`
is linkable with no build step, and the contrast gate blocks the build.

The gate has already paid for itself: it caught `color.border.interactive` at
2.90:1 against the page canvas, an SC 1.4.11 failure that the Phase 0 review had
not spotted.

**Usable output:** the existing Forms Builder app can adopt DS tokens
immediately, before a single component exists.

---

## Phase 2 — Foundations + Tier 1  ✅ *complete*

**Goal:** prove the architecture end to end with real components.

- ✅ Layout/content primitives: `Box` `Stack` `Inline` `Grid` `Container` `Text`
  `Heading` `Icon` `Divider` `VisuallyHidden` `FocusRing` `Spacer`
- ✅ Tier 1 components as **spec + CSS + HTML reference**: `Button` `IconButton`
  `Link` `Badge` `Tag` `Avatar` `Divider` `Spinner`
- ⬜ `@ds/icons`: pipeline, SVG optimisation, naming, ~30 icons
- ⬜ Accessibility and visual regression harness
- ⬜ Storybook (`html`) documenting every variant, size, state, theme

**Exit:** all eight Tier 1 components pass all quality gates in plain HTML/CSS,
with no framework involved. This is the phase that proves framework-agnosticism
is real rather than claimed.

---

## Phase 3 — Application shell  ← *we are here*

**Goal:** the components every application needs, whatever kind it is.

**Re-sequenced.** This phase was originally "React adapter + Tier 2 forms",
prioritised because the Forms Builder app was the only consumer visible at the
time. The stated goal is now a general-purpose application platform serving
**all kinds of application**, so forms lose their special claim on the ordering
and the app shell gains one: navigation, dialogs, alerts and cards are needed by
every application, while a DatePicker is needed by some.

Forms move to Phase 4. Nothing built so far is affected — primitives and Tier 1
were always general-purpose.

### 3a — CSS-only shell *(no JavaScript required)* ✅

`Card` · `Alert` · `Breadcrumb` · `Navigation` — shipped as spec + CSS.

### 3b — `@ds/core` + behavioural components

Brought forward from Phase 5, because the shell cannot be finished without it:

- Headless behaviours: focus trap, roving tabindex, dismiss, typeahead, positioning
- `Dialog` `Menu` `Dropdown` `Tabs` `Toast` `Tooltip` `Popover` `Drawer`

**Exit:** a complete application layout can be built from the system, in plain
HTML, with behaviour shared by every future adapter.

---

## Phase 4 — Framework adapters + forms

**Goal:** deliver the system to application code, and cover form input.

- `@ds/react`: every component shipped so far
- Tier 2: `Input` `Textarea` `Select` `Checkbox` `Radio` `Switch` `FileUpload`
  `PasswordInput`
- Form patterns: field composition, labels, help text, error association,
  validation summary, required/optional convention
- Cross-adapter contract test harness
- **Migrate the Forms Builder app** onto the design system

React is the first adapter because this repository's existing app is Next.js /
React 18. That is evidence about the adapter order, not about the component
order — and migrating a real app is the honest test of whether the API works.

**Exit:** Forms Builder runs on the design system; `Slider` and `DatePicker`
stay deferred (highest a11y cost in the tier, still no consumer need).

---

## Phase 5 — Angular and Vue adapters, remaining tiers

**Goal:** multi-framework parity, and the rest of the inventory.

- `@ds/angular`, `@ds/vue` for everything shipped so far
- Parity matrix enforced in CI — a component missing from an adapter blocks its
  "stable" status
- Remaining Tier 3/4: `Pagination` `Stepper` `Progress` `Skeleton`
- `high-contrast` theme; forced-colors verification
- `Slider`, `DatePicker` reconsidered on evidence of need

**Exit:** identical DOM, CSS classes, accessibility tree and public API across
all three frameworks, demonstrated by tests rather than by inspection.

---

## Phase 6 — Tier 5, tooling, scale

**Goal:** ergonomics once the system is proven.

- Tier 5: `Card` `List` `Table` `Accordion` `Timeline` `Tree`, `DataGrid` last
- `@ds/cli`: `ds create component`, `ds create token`, `ds validate tokens`
- Design tool integration and token round-trip
- `@ds/elements` (Web Components) **if** a non-framework consumer exists
- 1.0.0 stable release and support policy

The CLI is deliberately last. Built earlier it would encode a component
structure we have not yet validated (§31 of the brief).

---

## Sequencing rationale

| Decision | Why |
|---|---|
| Tokens before components | Components built on hardcoded values must be rewritten, not refactored |
| Plain HTML/CSS Tier 1 before any framework | Framework-agnosticism unproven at the point it is hardest to add later |
| React before Angular/Vue | The one real consumer today is React; parity is enforced from Phase 5 |
| App shell before forms | **Revised.** The goal is a platform for all kinds of application, so the components every application needs outrank the ones some do |
| `@ds/core` brought forward | Dialog, Menu, Tabs and Toast cannot ship without shared behaviour, and the shell is not a shell without them |
| DataGrid last | Highest complexity and a11y cost of any component in the inventory |
| CLI last | Scaffolding an unvalidated structure entrenches mistakes |

## Explicitly not scheduled

Mobile-native tokens (iOS/Android), email templates, a component marketplace,
runtime theme editor, AI-assisted generation. Each is plausible; none has a
stated consumer. They will be scheduled when one exists.
