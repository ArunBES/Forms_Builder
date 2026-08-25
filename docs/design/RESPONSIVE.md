# Responsive System

Status: **Proposed** — pending team approval (Phase 0, Discovery).

## Principle

**Components size to their container. Pages size to the viewport.**

A card in a sidebar and a card in a main column are the same component under
different constraints. If the card asks the *viewport* how wide it is, it
answers wrongly in the sidebar, in a dialog, and in a split pane. So:

- **Components** use container queries and intrinsic sizing.
- **Page layouts** use media queries and the breakpoint tokens below.

This split is the whole responsive strategy. It is also what lets components be
composed by consumers we have not met.

## Breakpoints

Four ranges. Mobile-first: styles apply from the breakpoint upward.

| Token | Min width | Range |
|---|---|---|
| *(base)* | 0 | **Mobile** — the default, written first |
| `breakpoint.sm` | 480px | Large mobile |
| `breakpoint.md` | 768px | **Tablet** |
| `breakpoint.lg` | 1024px | **Desktop** |
| `breakpoint.xl` | 1280px | **Large desktop** |

Deliberately not device-specific: no `iphone`, no `ipad-pro`, no `2xl`. These
are the points where *layout* genuinely needs to change, not an inventory of
hardware. Adding a breakpoint requires a governance case — each one multiplies
the states every component must be tested in.

Breakpoints are `px`, not `rem`. A `rem`-based breakpoint shifts when the user
changes their font size, which changes the *layout* they are in — surprising,
and it interacts badly with zoom.

## Container queries

Preferred for anything component-level:

```css
.ds-card { container-type: inline-size; container-name: ds-card; }

@container ds-card (min-width: 480px) {
  .ds-card__layout { grid-template-columns: auto 1fr; }
}
```

Components declare their own container; consumers do not have to know.

## Fluid sizing

Prefer intrinsic and fluid sizing over stepped breakpoints:

- `min()`, `max()`, `clamp()` for fluid type and spacing.
- `minmax()` and `auto-fit`/`auto-fill` for grids that reflow without any query.
- `flex-wrap` before a media query.

A layout that reflows continuously is more robust than one that snaps at four
widths, and it needs a quarter of the tests.

## Layout primitives

Consumers should rarely write raw media queries. `Container`, `Grid`, `Stack`
and `Inline` accept responsive token values and encapsulate the breakpoints, so
the breakpoint definition stays in one place (Principle 3).

## Requirements

| Requirement | Rule | WCAG |
|---|---|---|
| Reflow | Usable at 320px CSS width with no horizontal scrolling of content | 1.4.10 |
| Text resize | Readable and functional at 200% text size | 1.4.4 |
| Zoom | Usable at 400% zoom | 1.4.10 |
| Orientation | No lock to portrait or landscape | 1.3.4 |
| Target size | ≥ 24x24 px, ≥ 44x44 preferred, **at every breakpoint** | 2.5.8 |

The last one is the common failure: a control that meets target size on desktop
and shrinks below it on mobile. Target size is tested per breakpoint, not once.

## Testing

Every component is verified at 320px, 768px, 1024px and 1440px, plus 200% text
zoom, as part of its quality gates. Storybook's viewport addon makes this the
default way stories are reviewed rather than an extra step.
