/**
 * SCSS variables plus maps, for consumers with a Sass pipeline.
 *
 * Values are the CSS custom property references, not resolved literals, so a
 * Sass consumer still gets runtime theming rather than a snapshot of one
 * theme baked in at build time. `$ds-color-text-primary` is
 * `var(--ds-color-text-primary)`; the resolved literals live in the `-value`
 * maps for the rare case where Sass needs to compute with them.
 */
import { fileHeader } from "./header.mjs";

const scssName = (path) => `$ds-${path.split(".").join("-")}`;

export function renderScss({ themes, themeNames }, { invariant, themed }) {
  const base = themes.get(themeNames[0]);
  const all = [...invariant, ...themed];

  const lines = [
    fileHeader(
      "SCSS variables and maps.\n" +
        "// Variables resolve to CSS custom properties so Sass consumers keep runtime\n" +
        "// theming. Resolved literals are in the $ds-*-values maps below.",
      "line",
    ),
    "",
  ];

  lines.push("// Custom property references — use these in declarations.");
  for (const path of all) {
    lines.push(`${scssName(path)}: var(${base.get(path).cssVar});`);
  }

  lines.push("", "// Resolved literal values, per theme. For Sass-time computation only —", "// using these forfeits runtime theming.");
  for (const name of themeNames) {
    const model = themes.get(name);
    lines.push("", `$ds-${name}-values: (`);
    for (const path of all) {
      const v = String(model.get(path).value).replaceAll('"', '\\"');
      lines.push(`  "${path}": "${v}",`);
    }
    lines.push(");");
  }

  lines.push("", `$ds-themes: (${themeNames.map((n) => `"${n}": $ds-${n}-values`).join(", ")});`);
  return lines.join("\n") + "\n";
}
