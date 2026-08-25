#!/usr/bin/env node
/**
 * Validate the token source. Emits nothing — this runs before every build so
 * that a broken token set never produces output.
 *
 *   node scripts/validate.mjs [--verbose] [--contrast]
 */
import { loadSource } from "../lib/load.mjs";
import { validateAll, reportValidation } from "../lib/validate.mjs";
import { validateContrast } from "../lib/validators/contrast.mjs";

const args = new Set(process.argv.slice(2));
const model = loadSource();
const result = validateAll(model);

console.log(`Validating ${model.files.length} token files\n`);
console.log(reportValidation(result, { verbose: args.has("--verbose") }));

if (args.has("--contrast")) {
  const { results } = validateContrast(model);
  console.log("\nContrast report\n");
  const width = Math.max(...results.map((r) => r.pair.length));
  for (const r of results) {
    const status = r.exempt ? "exempt" : r.pass ? "pass" : "FAIL";
    const need = r.required ? `>= ${r.required}` : "n/a";
    console.log(
      `  ${status.padEnd(6)} ${String(r.theme).padEnd(5)} ${r.pair.padEnd(width)}  ` +
        `${String(r.ratio).padStart(6)}:1  (${need})`,
    );
  }
  const gated = results.filter((r) => !r.exempt);
  console.log(`\n  ${gated.length} gated pairs across ${model.themeNames.length} themes, ${gated.filter((r) => !r.pass).length} failing.`);
}

process.exit(result.ok ? 0 : 1);
