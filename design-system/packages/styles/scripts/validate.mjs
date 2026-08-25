#!/usr/bin/env node
/**
 * Validate the CSS source. Emits nothing; runs before every build.
 *
 *   node scripts/validate.mjs [--allowances]
 */
import { validateAll, reportValidation } from "../lib/validate.mjs";

const args = new Set(process.argv.slice(2));
const result = await validateAll();

console.log(`Validating ${result.files.length} CSS sources against ${result.tokenNames.size} tokens\n`);
console.log(reportValidation(result));
console.log(`\n${result.used.size} distinct tokens referenced.`);

if (result.allowances.length) {
  console.log(`\n${result.allowances.length} documented exception${result.allowances.length === 1 ? "" : "s"} to the no-hardcoded-values rule:`);
  for (const a of result.allowances) {
    console.log(`  ${a.where}  ${a.prop}: ${a.value}`);
    console.log(`      ${a.reason}`);
  }
}

process.exit(result.ok ? 0 : 1);
