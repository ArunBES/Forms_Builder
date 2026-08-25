# Component Contract Template

Status: **Proposed** (Phase 0).

Every component specification uses this template. A section may be marked
**"Not applicable"** *with a reason* — it may not be deleted. The absence of a
section is indistinguishable from an oversight; an explicit "not applicable" is
a decision.

The spec is written and reviewed **before** implementation. When spec and code
disagree, the spec is right and the code has a bug.

Worked example: [Button](specs/button.md).

---

```markdown
# <ComponentName>

Status: Proposed | In development | Experimental | Stable | Deprecated
Tier: 1–5 · Owner: · Spec version: · Last reviewed:

## 1. Purpose
What problem it solves, in one or two sentences. When to use it, and — more
usefully — when to use something else instead.

## 2. Anatomy
Named parts, with a diagram or annotated markup. The required DOM structure,
which every adapter must render identically.

## 3. Variants
Each variant, its intent, and when to use it. Variants name intent, never
appearance.

## 4. Sizes
Which of sm/md/lg apply, their dimensions (as tokens), and the default.

## 5. States
Only the states that apply. For each: trigger, visual change, and the
accessibility consequence.

## 6. Properties
| Prop | Type | Default | Required | Description |
Identical names and semantics in every framework.

## 7. Events
| Event | Payload | When |
Identical names in every framework.

## 8. Slots / Content
What can be placed inside, and what must not be. Content guidance: capitalisation,
length limits, truncation behaviour.

## 9. Keyboard behaviour
| Key | Action |
Complete. This table is the test plan.

## 10. Accessibility
Role, accessible name computation, ARIA used and why native HTML is
insufficient, focus behaviour, announcements, contrast requirements, target
size. Plus the per-component checklist from ACCESSIBILITY.md.

## 11. Responsive behaviour
How it adapts. Container queries used. Behaviour at 320px and at 200% zoom.

## 12. Theming
Which semantic tokens it reads; which component tokens it defines (ideally
none); what a theme can and cannot change about it.

## 13. Tokens consumed
The explicit list. This is what makes "no hardcoded values" auditable.

## 14. Examples
HTML, React, Angular and Vue for the same result — showing identical output.

## 15. Do
Correct usage, with reasons.

## 16. Don't
Incorrect usage, with the reason and the correct alternative.

## Implementation notes
Non-obvious decisions, browser quirks, known limitations, and any hardcoded
value with its written justification.
```
