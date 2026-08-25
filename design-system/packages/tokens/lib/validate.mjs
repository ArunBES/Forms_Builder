/**
 * Runs every validation gate and reports the combined result.
 *
 * Ordered cheapest-and-most-fundamental first: a schema error makes every
 * later result meaningless, so it is reported before anything else.
 */
import { loadSource } from "./load.mjs";
import { validateSchema } from "./validators/schema.mjs";
import { validateReferences } from "./validators/references.mjs";
import { validateNaming } from "./validators/naming.mjs";
import { validateDuplicates } from "./validators/duplicates.mjs";
import { validateLayering } from "./validators/layering.mjs";
import { validateThemeCompleteness } from "./validators/theme-completeness.mjs";
import { validateContrast } from "./validators/contrast.mjs";
import { validateGenerated } from "./validators/generated.mjs";
import { validateOrphans } from "./validators/orphans.mjs";
import { validateCssNames } from "./validators/css-names.mjs";
import { validateThemeManifest } from "./validators/theme-manifest.mjs";

export const GATES = [
  ["schema", validateSchema],
  ["generated", validateGenerated],
  ["references", validateReferences],
  ["naming", validateNaming],
  ["duplicates", validateDuplicates],
  ["css names", validateCssNames],
  ["layering", validateLayering],
  ["theme completeness", validateThemeCompleteness],
  ["theme manifest", validateThemeManifest],
  ["contrast", validateContrast],
  ["orphans", validateOrphans],
];

export function validateAll(model = loadSource()) {
  const gates = [];
  let errors = 0;
  let warnings = 0;

  for (const [name, run] of GATES) {
    const result = run(model);
    gates.push({ name, ...result });
    errors += result.errors.length;
    warnings += result.warnings.length;
  }

  return { model, gates, errors, warnings, ok: errors === 0 };
}

export function reportValidation({ gates, errors, warnings, ok }, { verbose = false } = {}) {
  const lines = [];

  for (const gate of gates) {
    const status = gate.errors.length ? "FAIL" : gate.warnings.length ? "warn" : "ok";
    lines.push(`  ${status.padEnd(4)}  ${gate.name}`);
    for (const e of gate.errors) lines.push(`        error: ${e}`);
    if (verbose || gate.errors.length) {
      for (const w of gate.warnings) lines.push(`        warn:  ${w}`);
    } else if (gate.warnings.length) {
      lines.push(`        (${gate.warnings.length} warning${gate.warnings.length === 1 ? "" : "s"}; run with --verbose)`);
    }
  }

  lines.push("");
  lines.push(
    ok
      ? `Token validation passed — ${warnings} warning${warnings === 1 ? "" : "s"}.`
      : `Token validation FAILED — ${errors} error${errors === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"}.`,
  );

  return lines.join("\n");
}
