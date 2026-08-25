#!/usr/bin/env node
/**
 * Rebuild in memory and compare against the committed dist/.
 * Same contract as @ds/tokens: generated artefacts are readable in review,
 * and hand-editing one is detectable.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildArtefacts } from "./build.mjs";
import { reportValidation } from "../lib/validate.mjs";
import { DIST } from "../lib/source.mjs";

let files;
try {
  ({ files } = await buildArtefacts());
} catch (err) {
  if (err.validation) {
    console.error(reportValidation(err.validation));
    process.exit(1);
  }
  throw err;
}

const stale = [];
const missing = [];
for (const [name, expected] of Object.entries(files)) {
  const target = join(DIST, name);
  if (!existsSync(target)) missing.push(name);
  else if (readFileSync(target, "utf8") !== expected) stale.push(name);
}

if (!stale.length && !missing.length) {
  console.log(`dist/ is up to date — ${Object.keys(files).length} stylesheets match the source.`);
  process.exit(0);
}

console.error("dist/ does not match the CSS source.\n");
for (const f of missing) console.error(`  missing:  dist/${f}`);
for (const f of stale) console.error(`  stale:    dist/${f}`);
console.error("\nRun `pnpm --filter @ds/styles build` and commit the result.");
process.exit(1);
