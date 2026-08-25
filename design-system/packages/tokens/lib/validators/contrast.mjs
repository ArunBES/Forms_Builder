/**
 * The gate that pays for the whole pipeline.
 *
 * Contrast errors are invisible in code review, trivially introduced by a
 * "small palette tweak", and expensive to find in an audit. Checking them
 * here turns an accessibility regression into a build failure.
 *
 * Pairs name SEMANTIC tokens, so a new theme is checked the moment it exists
 * without anyone remembering to add it here.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { SRC, resolveValue } from "../load.mjs";
import { contrastRatio, parseHex } from "../color.mjs";

export const PAIRS_PATH = join(SRC, "contrast-pairs.json");

export function loadContrastPairs(path = PAIRS_PATH) {
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Round the way a reviewer would, so a 4.499 never reports as "4.50 PASS". */
const floor2 = (n) => Math.floor(n * 100) / 100;

export function validateContrast(model, { pairs = loadContrastPairs() } = {}) {
  const errors = [];
  const warnings = [];
  const results = [];

  if (!pairs) {
    warnings.push("No src/contrast-pairs.json found — contrast is not being checked");
    return { errors, warnings, results };
  }

  const themeNames = model.themeNames.length ? model.themeNames : [undefined];

  for (const pair of pairs.pairs) {
    const target = pairs.targets[pair.target];
    if (!target) {
      errors.push(`contrast-pairs.json — unknown target "${pair.target}"`);
      continue;
    }

    for (const themeName of themeNames) {
      const label = `${pair.foreground} on ${pair.background}`;
      let fg;
      let bg;
      try {
        fg = resolveValue(`{${pair.foreground}}`, model, themeName);
        bg = resolveValue(`{${pair.background}}`, model, themeName);
      } catch (err) {
        errors.push(`contrast [${themeName}] ${label} — ${err.message}`);
        continue;
      }

      // Alpha compositing is not modelled; a translucent token here would
      // silently be measured as opaque, so refuse rather than mislead.
      for (const [name, value] of [[pair.foreground, fg], [pair.background, bg]]) {
        if (parseHex(value)[3] !== 1) {
          errors.push(
            `contrast [${themeName}] ${name} is translucent (${value}); contrast pairs must be opaque`,
          );
        }
      }

      const ratio = floor2(contrastRatio(fg, bg));
      const pass = ratio >= target.ratio;
      results.push({ theme: themeName, pair: label, fg, bg, ratio, required: target.ratio, pass });

      if (!pass) {
        errors.push(
          `contrast [${themeName}] ${label} — ${ratio}:1, needs ${target.ratio}:1 ` +
            `(${target.criterion}). Resolved ${fg} on ${bg}.`,
        );
      }
    }
  }

  // Exemptions are recorded, reported, and never silently skipped.
  for (const ex of pairs.exempt ?? []) {
    for (const themeName of themeNames) {
      try {
        const fg = resolveValue(`{${ex.foreground}}`, model, themeName);
        const bg = resolveValue(`{${ex.background}}`, model, themeName);
        results.push({
          theme: themeName,
          pair: `${ex.foreground} on ${ex.background}`,
          fg,
          bg,
          ratio: floor2(contrastRatio(fg, bg)),
          required: null,
          pass: true,
          exempt: true,
          reason: ex.reason,
        });
      } catch (err) {
        errors.push(`contrast [${themeName}] exempt pair ${ex.foreground} — ${err.message}`);
      }
    }
  }

  return { errors, warnings, results };
}
