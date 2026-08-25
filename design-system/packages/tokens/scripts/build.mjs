#!/usr/bin/env node
/**
 * Build the token outputs.
 *
 * Validation runs first and hard-stops on failure, so a broken token set never
 * produces output. Everything written here is a build artefact: committed so
 * reviewers can read it, never hand-edited, and checked by `npm run check`.
 */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadSource } from "../lib/load.mjs";
import { validateAll, reportValidation } from "../lib/validate.mjs";
import { buildAllThemes, partition } from "../lib/dictionary.mjs";
import { renderTokensCss, renderThemeCss, renderSystemPreferenceCss } from "../lib/formats/css.mjs";
import { renderScss } from "../lib/formats/scss.mjs";
import { renderJs, renderTs, renderDts } from "../lib/formats/javascript.mjs";
import { renderJson } from "../lib/formats/json.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const DIST = join(here, "..", "dist");

/** Produce every output artefact as { relativePath: contents }. */
export async function buildArtefacts() {
  const source = loadSource();
  const validation = validateAll(source);
  if (!validation.ok) {
    throw Object.assign(new Error("Token validation failed"), { validation });
  }

  const model = await buildAllThemes(source.themeNames);
  const partitioned = partition(model);
  const [defaultTheme] = model.themeNames;

  const files = {
    "tokens.css": renderTokensCss(model, partitioned),
    "_tokens.scss": renderScss(model, partitioned),
    "tokens.js": renderJs(model, partitioned),
    "tokens.ts": renderTs(model, partitioned),
    "tokens.d.ts": renderDts(model, partitioned),
    "tokens.json": renderJson(model, partitioned),
  };

  for (const name of model.themeNames) {
    files[join("themes", `${name}.css`)] = renderThemeCss(
      name,
      model.themes.get(name),
      partitioned.themed,
      { isDefault: name === defaultTheme },
    );
  }

  const systemPreference = renderSystemPreferenceCss(model, partitioned.themed);
  if (systemPreference) files[join("themes", "system-preference.css")] = systemPreference;

  return { files, model, partitioned, validation };
}

export function writeArtefacts(files, dist = DIST) {
  rmSync(dist, { recursive: true, force: true });
  for (const [relative, contents] of Object.entries(files)) {
    const target = join(dist, relative);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const { files, model, partitioned, validation } = await buildArtefacts();
    writeArtefacts(files);

    const total = partitioned.invariant.length + partitioned.themed.length;
    console.log(
      `Built ${total} tokens ` +
        `(${partitioned.invariant.length} theme-invariant, ${partitioned.themed.length} themed) ` +
        `across ${model.themeNames.length} themes: ${model.themeNames.join(", ")}`,
    );
    for (const name of Object.keys(files).sort()) console.log(`  dist/${name}`);
    if (validation.warnings) console.log(`\n${validation.warnings} validation warnings (run \`npm run validate -- --verbose\`)`);
  } catch (err) {
    if (err.validation) {
      console.error(reportValidation(err.validation));
      console.error("\nNo output written.");
      process.exit(1);
    }
    throw err;
  }
}
