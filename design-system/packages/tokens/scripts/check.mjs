#!/usr/bin/env node
/**
 * Rebuild in memory and compare against what is committed in dist/.
 *
 * Generated artefacts are committed so reviewers can read them and so a token
 * change shows up as a readable diff. That only stays honest if hand-editing
 * is detectable — this is the check that makes it so.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { buildArtefacts, DIST } from "./build.mjs";
import { reportValidation } from "../lib/validate.mjs";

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

for (const [relative, expected] of Object.entries(files)) {
  const target = join(DIST, relative);
  if (!existsSync(target)) {
    missing.push(relative);
    continue;
  }
  if (readFileSync(target, "utf8") !== expected) stale.push(relative);
}

if (!stale.length && !missing.length) {
  console.log(`dist/ is up to date — ${Object.keys(files).length} artefacts match the token source.`);
  process.exit(0);
}

console.error("dist/ does not match the token source.\n");
for (const f of missing) console.error(`  missing:  dist/${f}`);
for (const f of stale) console.error(`  stale:    dist/${f}`);
console.error(
  "\nGenerated artefacts are never edited by hand. Run `pnpm --filter @ds/tokens build` " +
    "and commit the result.",
);
process.exit(1);
