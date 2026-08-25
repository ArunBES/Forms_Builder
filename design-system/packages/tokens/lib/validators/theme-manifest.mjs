/**
 * The theme manifest must name a real default and list every theme, so that
 * adding a theme file without registering it cannot silently change which
 * theme lands on :root.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { SRC } from "../load.mjs";

export function validateThemeManifest({ themeNames, themes }, { srcDir = SRC } = {}) {
  const errors = [];
  const warnings = [];
  const path = join(srcDir, "themes.json");

  if (!existsSync(path)) {
    if (themeNames.length > 1) {
      warnings.push(
        "No src/themes.json — theme order is alphabetical, so which theme lands on :root is incidental",
      );
    }
    return { errors, warnings };
  }

  const manifest = JSON.parse(readFileSync(path, "utf8"));

  if (!manifest.default) {
    errors.push("themes.json — no \"default\" theme named");
  } else if (!themes.has(manifest.default)) {
    errors.push(`themes.json — default theme "${manifest.default}" has no src/theme/${manifest.default}.json`);
  }

  for (const name of manifest.order ?? []) {
    if (!themes.has(name)) errors.push(`themes.json — order lists "${name}", which has no theme file`);
  }
  for (const name of themes.keys()) {
    if (!(manifest.order ?? []).includes(name)) {
      errors.push(`themes.json — theme "${name}" exists but is not listed in "order"`);
    }
  }

  return { errors, warnings };
}
