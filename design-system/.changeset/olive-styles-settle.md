---
"@ds/styles": minor
"@ds/tokens": minor
---

Initial release of the foundation CSS.

`@ds/styles` ships the cascade layer order, a small reset and token-driven base
element styles. Semantic HTML with no class attributes renders correctly in both
themes; `examples/base.html` demonstrates it.

Four builds: `ds.css` and `ds.min.css` (require `@ds/tokens/tokens.css`), and
`ds.full.css` and `ds.full.min.css` with the tokens inlined for a single-request
plain-HTML integration.

Three CSS gates run before emit, alongside stylelint: cascade layer discipline,
cross-package token usage, and no hardcoded design values. The token-usage gate
reads the token set `@ds/tokens` actually publishes, so a typo like
`var(--ds-color-text-primry)` — otherwise silent, because the property resolves
to nothing and the element inherits — fails the build.

`@ds/tokens` adds `typography.heading.5` and `typography.heading.6`, needed so
base element styles can cover all six heading levels without inventing sizes.
