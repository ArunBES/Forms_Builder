---
"@ds/styles": minor
"@ds/tokens": minor
---

Layout and content primitives: Box, Stack, Inline, Grid, Container, Spacer,
Divider, Text, Heading, Icon, VisuallyHidden and FocusRing.

Configured by enumerated `data-ds-*` attributes, so `data-ds-gap="4"` works and
`data-ds-gap="17px"` does nothing — the enumeration is the enforcement of
"token values only". Grid reflows by container query rather than viewport, so
the same grid is correct in a sidebar, a main column and a dialog.

`@ds/tokens` activates the component token level (previously empty) with
`container.max.*` and `grid.column.min` — component-specific dimensions with no
semantic equivalent, which is the case COMPONENT_TOKENS.md admits a component
token for.
