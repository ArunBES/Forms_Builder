/**
 * Runs every CSS gate. Same shape as the token pipeline's validator, so the
 * two packages report failures identically.
 */
import { loadSource, loadTokenNames } from "./source.mjs";
import { validateLayers } from "./validators/layers.mjs";
import { validateTokenUsage } from "./validators/token-usage.mjs";
import { validateHardcoded } from "./validators/hardcoded.mjs";

export async function validateAll(files = loadSource()) {
  const tokenNames = await loadTokenNames();

  const layers = validateLayers(files);
  const usage = validateTokenUsage(files, { tokenNames });
  const hardcoded = validateHardcoded(files);

  const gates = [
    { name: "cascade layers", ...layers },
    { name: "token usage", ...usage },
    { name: "no hardcoded values", ...hardcoded },
  ];

  const errors = gates.reduce((n, g) => n + g.errors.length, 0);
  const warnings = gates.reduce((n, g) => n + g.warnings.length, 0);

  return {
    files,
    gates,
    errors,
    warnings,
    ok: errors === 0,
    tokenNames,
    used: usage.used,
    allowances: hardcoded.allowances,
  };
}

export function reportValidation({ gates, errors, warnings, ok }) {
  const lines = [];
  for (const gate of gates) {
    const status = gate.errors.length ? "FAIL" : gate.warnings.length ? "warn" : "ok";
    lines.push(`  ${status.padEnd(4)}  ${gate.name}`);
    for (const e of gate.errors) lines.push(`        error: ${e}`);
    for (const w of gate.warnings) lines.push(`        warn:  ${w}`);
  }
  lines.push("");
  lines.push(
    ok
      ? `CSS validation passed — ${warnings} warning${warnings === 1 ? "" : "s"}.`
      : `CSS validation FAILED — ${errors} error${errors === 1 ? "" : "s"}.`,
  );
  return lines.join("\n");
}
