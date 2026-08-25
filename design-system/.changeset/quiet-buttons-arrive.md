---
"@ds/styles": minor
"@ds/tokens": minor
---

Tier 1 components: Button, IconButton, Link, Badge, Tag, Avatar and Spinner,
each as spec + CSS. All work in plain HTML with no JavaScript.

`@ds/tokens` adds `control.height.*` (shared by every interactive control),
`avatar.size.*` and `spinner.duration`, and five contrast pairs covering the
colour combinations the new variants introduced — bringing the gate to 62 pairs
across both themes.

Two decorative border pairs were reclassified as documented exemptions rather
than gated: WCAG 2.2 SC 1.4.11's 3:1 applies to boundaries needed to *identify*
a component, which a card edge is not.
