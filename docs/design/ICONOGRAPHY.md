# Iconography

Status: **Proposed** — pending team approval (Phase 0, Discovery).
Package (Phase 2): `@ds/icons`

## Drawing rules

| Property | Value | Rationale |
|---|---|---|
| Grid | 24 x 24 | Divides cleanly by the 4px spacing unit |
| Live area | 20 x 20 | 2px padding all round keeps icons optically aligned with text |
| Style | Outline first | Reads clearly at small sizes; filled variants only for selected/active states |
| Stroke | 1.5px at 24px | Thinner disappears at 16px; thicker looks heavy beside 400-weight text |
| Terminals | Round caps and joins | Consistent silhouette across the set |
| Corner radius | 2px | Matches `radius.xs` |
| Colour | `currentColor` **only** | The icon inherits text colour, so it is correct in every theme with zero extra tokens |
| Viewbox | `0 0 24 24` | One box for the whole set |

`currentColor` is the single most important rule: it means the icon system needs
no colour tokens of its own and cannot fall out of sync with a theme.

## Sizes

| Token | Size | Use |
|---|---|---|
| `icon.size.sm` | 16px | Inline with 14px text, dense tables |
| `icon.size.md` | 20px | **Default** — inline with 16px body, buttons |
| `icon.size.lg` | 24px | Standalone icon buttons, list leading icons |
| `icon.size.xl` | 32px | Empty states, feature callouts |

**Optical sizing:** an icon rendered at 16px is not the 24px icon scaled down —
its strokes would render at 1px and go fuzzy on non-integer device pixel ratios.
Icons used at 16px are drawn on a 16px grid with a 1.25px stroke. Where a
dedicated small drawing does not exist, the 24px drawing is used and the fact is
recorded, so the gap is visible rather than silently shipped.

**Alignment:** icons align to the text's cap height, not its baseline or its
em box, so an icon beside a label looks centred rather than sunk.

## Accessibility

Two modes, and every icon usage must declare which it is:

```html
<!-- Decorative: label already present in text -->
<button class="ds-button">
  <svg class="ds-icon" aria-hidden="true" focusable="false">…</svg>
  Save
</button>

<!-- Meaningful: the icon IS the label -->
<button class="ds-icon-button" aria-label="Delete form">
  <svg class="ds-icon" aria-hidden="true" focusable="false">…</svg>
</button>
```

Rules:

- Decorative icons: `aria-hidden="true"` and `focusable="false"` (the latter for
  legacy IE/Edge SVG focus behaviour, and harmless elsewhere).
- Meaningful icons: the accessible name goes on the **control**, not the SVG.
- **An icon is never the sole indicator of state.** Error, success and warning
  always pair an icon with text — this is how the system satisfies "never colour
  alone" while remaining scannable.
- Icon-only controls must also meet the 24x24 target size minimum (SC 2.5.8);
  the system targets 44x44 for standalone icon buttons.

## Naming

```text
<object>-<modifier>?-<direction|state>?
```

`chevron-down` · `arrow-right` · `document-add` · `trash` · `check-circle` ·
`alert-triangle` · `eye-off`

Rules: singular nouns; American spelling for consistency with DOM/CSS
vocabulary; name by **what it depicts**, never by what it is used for
(`trash`, not `delete-button-icon`) — the same drawing gets reused for a purpose
nobody predicted.

## Delivery

- Source SVGs in `packages/icons/src/`, optimised with SVGO in the build.
- Each icon compiles to an individually importable module, so bundlers can
  tree-shake; no barrel-only entry point that pulls the whole set.
- A sprite sheet is also emitted for plain-HTML consumers who cannot bundle.
- Metadata (name, tags, category, keywords) is generated for docs and search.

## Governance

An icon enters the set only via review, checked against: does an existing icon
already mean this? Does it follow the drawing rules? Does it read at 16px? Is it
culturally neutral? Does it duplicate a meaning already covered?

Ad-hoc external icons must not be dropped into product code — that is how sets
end up with four different check marks. Requests go through the same intake as a
new token.
