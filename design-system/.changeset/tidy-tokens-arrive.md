---
"@ds/tokens": minor
---

Initial release of the canonical design tokens.

DTCG JSON source with three levels (primitive, semantic, component), light and
dark themes, and six generated outputs: CSS custom properties, per-theme CSS,
SCSS, TypeScript, JavaScript and flat JSON.

Validation runs before emit and covers schema, generated-file drift,
references, naming, duplicates, CSS name collisions, layering, theme
completeness, the theme manifest, and colour contrast. Contrast pairs name
semantic tokens, so every theme is checked automatically.

The contrast gate caught a real defect in the proposed palette on its first
run: `color.border.interactive` measured 2.90:1 against the page canvas, below
the 3:1 that WCAG 2.2 SC 1.4.11 requires for form control borders. Light theme
now maps it to `neutral.600` (4.00:1).
