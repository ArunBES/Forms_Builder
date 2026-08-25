---
"@ds/styles": minor
"@ds/tokens": minor
---

Application shell: Card, Alert, Navigation, AppBar and Breadcrumb — spec plus
CSS for each, no JavaScript required.

`@ds/tokens` adds tinted feedback surfaces (`color.feedback.*.surface`) for
Alert, and eight contrast pairs covering text and icon on each of them. The gate
caught `feedback.warning.icon` at 2.92:1 against its own tinted surface, so the
light-theme token moved from `amber.500` to `amber.600`. Now 78 pairs, 0
failing.
