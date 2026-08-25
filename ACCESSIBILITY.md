# Accessibility

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Target: **WCAG 2.2 Level AA**, plus selected AAA criteria where cheap.

Accessibility is Principle 1 — it outranks every other principle in this
system. A component that fails a gate here does not ship, regardless of
schedule.

## 1. Where accessibility lives

| Concern | Layer | Written how many times |
|---|---|---|
| Roles, semantics, required DOM | Component specification | Once |
| Keyboard, focus management, ARIA state | `@ds/core` (headless TS) | Once |
| Contrast, focus visibility, target size | Tokens + `@ds/styles` | Once |
| Wiring only | Framework adapters | Once per framework, no decisions |

Because behaviour lives in `@ds/core`, an accessibility fix lands for React,
Angular and Vue in the same commit. This is the strongest practical argument
for the architecture in [ADR-0001](docs/architecture/adr/0001-framework-neutral-implementation-layer.md).

## 2. Non-negotiable rules

1. **Semantic HTML first.** ARIA only where HTML has no equivalent.
   `<button>`, never `<div onclick>`.
2. **Never colour alone.** Meaning is carried by icon, text or shape as well.
3. **Never remove the focus indicator.** `:focus-visible` styling is mandatory
   and comes from the shared `FocusRing`.
4. **Every control has an accessible name.** Icon-only controls carry a visible
   tooltip *and* an accessible name.
5. **Errors are programmatically associated** with their field
   (`aria-describedby`), announced, and stated in text.
6. **All functionality is keyboard operable**, with no traps except intentional,
   escapable modal focus traps.
7. **Motion respects `prefers-reduced-motion`.**
8. **Nothing is announced that is not perceivable, and nothing perceivable is
   unannounced.**

## 3. Contrast targets

| Content | Minimum | WCAG SC |
|---|---|---|
| Body text (< 18.66px regular / < 24px) | 4.5:1 | 1.4.3 |
| Large text (≥ 24px, or ≥ 18.66px bold) | 3:1 | 1.4.3 |
| UI component boundaries, form borders, icons conveying meaning | 3:1 | 1.4.11 |
| Focus indicator vs. adjacent colours | 3:1 | 1.4.11 |
| Disabled controls | exempt | 1.4.3 |

Disabled text in this system measures 3.12:1 — deliberately below the text
threshold to read as disabled, which SC 1.4.3 permits. Disabled state is
therefore **never** the only signal that a control is unavailable; a reason is
always available in adjacent text.

Every documented pair in [docs/tokens/SEMANTIC.md](docs/tokens/SEMANTIC.md) is
verified by the token pipeline, in light and dark. Contrast failure is a build
failure.

## 4. WCAG 2.2 criteria that shape component design

The criteria added in WCAG 2.2 change concrete decisions, so they are called out
explicitly:

| SC | Level | What it forces here |
|---|---|---|
| **2.4.11 Focus Not Obscured (Min)** | AA | Sticky headers, toolbars and Drawer must not cover a focused element; components scroll focus into view |
| **2.5.7 Dragging Movements** | AA | Slider, reorderable lists and FileUpload need a non-drag alternative (keyboard, buttons) |
| **2.5.8 Target Size (Min)** | AA | Interactive targets ≥ 24x24 CSS px including spacing; system targets 44x44 where layout allows |
| **3.2.6 Consistent Help** | A | Help affordances stay in a consistent position — a pattern rule, documented in Patterns |
| **3.3.7 Redundant Entry** | A | Multi-step forms must not re-ask for information already given |
| **3.3.8 Accessible Authentication (Min)** | AA | No cognitive-function test; `PasswordInput` must permit paste and password managers |
| **2.4.13 Focus Appearance** | AAA | Adopted as our focus-ring target: ≥ 2px thick perimeter, ≥ 3:1 against adjacent colours |

`PasswordInput` must permit paste — that single rule is why it is a specified
component rather than an application-level concern.

## 5. Keyboard contracts

Interactive components follow published patterns (WAI-ARIA Authoring Practices)
unless there is a documented reason not to.

| Component | Keys |
|---|---|
| Button | `Enter`, `Space` |
| Link | `Enter` |
| Checkbox / Switch | `Space` |
| Radio group | `Arrow` moves and selects; group is one tab stop |
| Select / Dropdown | `Enter`/`Space`/`Arrow` open; `Arrow` move; `Enter` select; `Esc` close; typeahead |
| Tabs | `Arrow` move; `Home`/`End`; `Enter`/`Space` if manual activation |
| Dialog | Focus moves in on open; trapped; `Esc` closes; focus restored to invoker |
| Menu | `Arrow` move; `Esc` close; typeahead; `Home`/`End` |
| Tooltip | Shows on focus, not only hover; `Esc` dismisses (SC 1.4.13) |
| Slider | `Arrow` step; `PageUp`/`PageDown` large step; `Home`/`End` |
| Table / DataGrid | Documented per spec; grid navigation only when it is a grid |

Every one of these is a test case, not a paragraph.

## 6. Focus management

- Indicator: `FocusRing` primitive, ≥ 2px, ≥ 3:1 against both the component and
  the page behind it, offset so it is visible on filled and outlined controls.
- `:focus-visible` for keyboard; no ring on pointer interaction with controls
  where that is conventional — but never suppressed for keyboard.
- Dialog/Drawer: focus in on open, trapped while open, restored to the invoking
  element on close, background made inert.
- Route/step changes move focus to the new heading, not to `<body>`.
- Focus is never obscured by sticky UI (SC 2.4.11).

## 7. Motion and reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  /* Motion tokens collapse to near-zero; state changes remain instant and visible */
}
```

Reduced motion is implemented at the **token** layer, not per component, so no
component can forget it. Motion never carries information alone; parallax,
auto-playing carousels and motion longer than 500ms on state change are out of
scope by policy. See [docs/design/MOTION.md](docs/design/MOTION.md).

## 8. Testing

| Level | Tool | Catches |
|---|---|---|
| Automated rules | axe-core in unit + browser tests | ~30–40% of issues: names, roles, contrast, duplicate ids |
| Keyboard | Playwright scripted key sequences per spec | Traps, ordering, activation, restoration |
| Screen reader | Manual: NVDA/Firefox, VoiceOver/Safari, per release | Announcement quality, live regions |
| Contrast | Token pipeline | Palette regressions, incomplete themes |
| Zoom / reflow | Playwright at 200% and 320px width | SC 1.4.10, 1.4.4 |
| Visual | Snapshot incl. focus and forced-colors | Focus ring loss, high-contrast breakage |

**Automated testing is a floor, not a pass.** No component clears the
accessibility gate on axe alone; manual keyboard and screen-reader verification
is a required, recorded step (see
[quality gates](docs/governance/QUALITY_GATES.md)).

## 9. Per-component accessibility checklist

Recorded in each spec, verified at the Accessibility Review gate:

```text
[ ] Native semantics used; ARIA only where necessary and valid
[ ] Accessible name, role and value correct in the accessibility tree
[ ] Full keyboard operation matches the documented contract
[ ] Focus visible, ordered, restored, and never obscured
[ ] Contrast verified in light, dark, and forced-colors
[ ] Target size ≥ 24x24 px (≥ 44x44 preferred)
[ ] State changes announced (aria-live / aria-expanded / aria-busy)
[ ] Errors associated, announced, and stated in text
[ ] No meaning carried by colour alone
[ ] Reduced-motion honoured
[ ] Verified with at least one screen reader
[ ] Works at 200% zoom and 320px viewport width
```
