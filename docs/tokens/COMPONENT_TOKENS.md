# Level 3 — Component Tokens

Status: **Proposed** (Phase 0).

## The default answer is no

Most components need **zero** component tokens. Before adding one:

```text
1. Does a semantic token already express this?              → use it
2. Should this value be consistent across components?       → semantic token
3. Is this genuinely specific to this one component?        → component token
4. Would a theme ever need to override this alone?          → component token
```

If steps 1 or 2 apply, stop. A component token added out of habit becomes public
API that themes are expected to honour forever.

## What component tokens are actually for

Two legitimate cases:

**A. A dimension only this component has.**

```text
button.height.md          = 40px      -- not a general spacing value
input.height.md           = 40px      -- must match button for aligned form rows
switch.track.width        = 36px
avatar.size.md            = 32px
```

`button.height.md` and `input.height.md` are the archetypal good example:
40px is not a spacing token, it is a control-height decision, and the two must
stay equal or every form row looks broken. Naming it makes that relationship
explicit and testable.

**B. A component that must be themeable independently.**

A brand theme might want a pill-shaped primary button without making every
surface in the system pill-shaped:

```text
button.radius = {radius.md}     →  brand theme overrides to {radius.full}
```

## Rules

1. Component tokens reference **semantic** tokens, not primitives. Skipping the
   semantic layer is a validator error — it is how a component quietly opts out
   of theming.
2. Named `<component>.<part>.<property>.<variant>.<state>`.
3. Documented in the component's spec, in its "Tokens consumed" section.
4. Public API: adding one is a minor version, changing its meaning is major.
5. Removed when unused — they do not get to linger.

## Good and bad

```text
✅ button.height.md            = 40px                        -- component-specific dimension
✅ button.primary.background   = {color.action.primary.background}
✅ input.border.focus          = {color.border.focus}
✅ dialog.max-width            = 560px                       -- only a dialog has this

❌ button.color.blue           = {color.brand.700}   -- names appearance; bypasses semantics
❌ card.text.color             = {color.text.primary} -- adds nothing; use the semantic directly
❌ button.margin.bottom        = {space.4}            -- components never set outer margin
❌ button.primary.background   = "#3d5abc"            -- raw value; skips both layers
```

The third one is worth dwelling on: it violates Principle 6 as well as the token
rules. A component that sets its own outer margin cannot be composed.

## Structure

```text
packages/tokens/src/component/
├── button.json
├── input.json
└── … one file per component that needs one (many will have none)
```
