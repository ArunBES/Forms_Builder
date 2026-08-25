# Quality Gates

Status: **Proposed** (Phase 0).

A component is production-ready — `Stable` — only when **every** gate below is
met. Gates are not weighted and not negotiable; there is no "8 of 10 is fine".
A component that clears eight gates is `Experimental` and says so.

## The gates

### 1. Design specification ✓
All 16 sections of the [contract template](../components/CONTRACT_TEMPLATE.md)
complete. Every applicable state designed. Spec reviewed and versioned.

### 2. Token usage ✓
No hardcoded colours, spacing, typography, radii, shadows or durations. Every
value traces to a token. Any exception carries a written justification in the
spec's implementation notes and explicit reviewer agreement.
*Enforced by Stylelint — build failure.*

### 3. Responsive behaviour ✓
Verified at 320px, 768px, 1024px, 1440px. Usable at 200% text zoom and 400%
page zoom. Target size held at **every** breakpoint. No horizontal scroll at
320px.

### 4. Accessibility ✓
The full [checklist](../../ACCESSIBILITY.md#9-per-component-accessibility-checklist).
Automated axe clean, **plus** manual keyboard verification, **plus** at least one
screen reader. Automated alone does not clear this gate — axe catches roughly a
third of real issues.

### 5. Keyboard support ✓
Every key in the spec's keyboard table works. Focus visible, ordered, restored,
never trapped except intentionally and escapably, never obscured (SC 2.4.11).

### 6. Tests ✓
- Unit tests for behaviour, events, state and the API contract
- Accessibility tests (axe) across variants and both themes
- Visual regression baselines including focus and hover states
- Cross-adapter contract tests proving identical DOM and API

### 7. Documentation ✓
Storybook stories for every variant, size and state. Docs page with usage
guidance, do/don't, and working examples for **every** shipped framework.

### 8. Theme support ✓
Correct in light and dark. Contrast verified in both. No theme-specific
component CSS. Survives `forced-colors`.

### 9. API documentation ✓
Every prop and event documented with type and default. TypeScript types exported.
Prop names and semantics identical across all adapters.

### 10. Visual review ✓
Reviewed against the spec by Design. Optical alignment, spacing rhythm and
type hierarchy checked by eye — the thing automation cannot do.

## Gate ownership

| Gate | Signs off |
|---|---|
| 1, 10 | Design |
| 2, 6, 9 | Core |
| 3 | Core + Design |
| 4, 5 | Accessibility |
| 7 | Core + Docs |
| 8 | Core + Design |

## Automated vs. human

| Automated (blocks merge) | Human (blocks release) |
|---|---|
| Token usage lint | Spec completeness |
| Contrast validation | Visual review |
| axe accessibility rules | Screen reader verification |
| Unit and contract tests | Keyboard feel and focus order sanity |
| Visual regression diffs | API design judgement |
| Bundle size budget | Documentation quality |
| Import boundary lint | Naming judgement |

The automated column exists so the human column has time to do its job.

## Release checklist

```text
✓ Design specification        ✓ Tests
✓ Token usage                 ✓ Documentation
✓ Responsive behaviour        ✓ Theme support
✓ Accessibility               ✓ API documentation
✓ Keyboard support            ✓ Visual review
✓ Parity matrix updated       ✓ Changeset added
```
