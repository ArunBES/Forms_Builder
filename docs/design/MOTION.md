# Motion

Status: **Proposed** — pending team approval (Phase 0, Discovery).

## Purpose

Motion in this system exists to do three jobs and nothing else:

1. **Continuity** — show where something came from and where it went.
2. **Hierarchy** — show what is above what (a dialog arrives over the page).
3. **State** — confirm that an action registered.

Motion that does none of these is decoration, and decoration is cost with no
benefit. If a component's animation cannot be assigned to one of the three, it
should be removed.

## Duration tokens

| Token | Value | Use |
|---|---|---|
| `duration.instant` | 0ms | Reduced-motion target; state that must not lag |
| `duration.fast` | 100ms | Hover, focus, small colour and border changes |
| `duration.normal` | 200ms | **Default** — most enter/exit, expand/collapse |
| `duration.slow` | 300ms | Large surfaces: drawer, dialog, full-width panels |
| `duration.deliberate` | 400ms | Rare, page-level transitions only |

Rule: **duration scales with distance and size, not with importance.** A large
drawer travelling a long way needs longer than a checkbox tick. Anything over
400ms in UI reads as slow, not as elegant.

## Easing tokens

| Token | Curve | Use |
|---|---|---|
| `easing.standard` | `cubic-bezier(0.2, 0, 0, 1)` | **Default** — anything moving within the screen |
| `easing.emphasized` | `cubic-bezier(0.3, 0, 0, 1)` | Elements entering and taking focus |
| `easing.entrance` | `cubic-bezier(0, 0, 0, 1)` | Arriving from off-screen — fast start, soft landing |
| `easing.exit` | `cubic-bezier(0.3, 0, 1, 1)` | Leaving — accelerate away, do not linger |
| `easing.linear` | `linear` | Only for continuous motion: spinners, progress |

Rationale: entrances decelerate (the eye needs to catch the element as it
settles), exits accelerate (the element is no longer needed, so it should not
hold attention). Symmetric ease-in-out makes both feel sluggish.

## Property policy

Animate **`transform` and `opacity`** wherever possible — they are compositable
and do not force layout. Animating `width`, `height`, `top` or `margin` triggers
layout on every frame.

Where a size change is genuinely required (Accordion, Collapse), use modern
intrinsic-size interpolation with a measured fallback, documented in the
component's spec rather than improvised per consumer.

## Reduced motion

Implemented at the **token layer**, so no component can forget it:

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --ds-duration-fast: 0ms;
    --ds-duration-normal: 0ms;
    --ds-duration-slow: 0ms;
    --ds-duration-deliberate: 0ms;
  }
}
```

Rules:

- Reduced motion means **no movement**, not **no feedback**. State changes still
  happen — they happen instantly. Opacity cross-fades of ≤ 100ms are acceptable
  where an instant swap would be disorienting.
- Nothing that conveys information may exist only in motion.
- Auto-playing motion longer than 5 seconds must be pausable (SC 2.2.2).
- Parallax, auto-advancing carousels and motion-only affordances are out of
  scope by policy.

## Do / Don't

| Do | Don't |
|---|---|
| Animate `transform`/`opacity` | Animate layout properties |
| Use `duration.fast` for hover | Animate hover at 300ms — it feels broken |
| Make exits quicker than entrances | Use one duration for everything |
| Let motion tokens carry reduced-motion | Re-implement the media query per component |
| Remove animation that has no job | Add motion because a surface looks static |
