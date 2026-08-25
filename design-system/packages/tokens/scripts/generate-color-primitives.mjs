#!/usr/bin/env node
/**
 * Regenerate src/primitive/color.json from the OKLCH ramp definition.
 *
 * The colour primitives are generated rather than hand-authored so that a
 * palette change is a change to a hue or a curve, not to 67 hex values. The
 * output is committed (it is token *source*, and reviewers must be able to
 * read it) but it must never be hand-edited — `npm run validate` fails if the
 * committed file does not match what this script produces.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { generateRamps, COLOR_FAMILIES } from "../lib/color.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const COLOR_PRIMITIVE_PATH = join(here, "..", "src", "primitive", "color.json");

/** Build the DTCG document for the colour primitives. */
export function buildColorPrimitives() {
  const ramps = generateRamps();
  const color = {
    $description:
      "Primitive colour ramps. Generated in OKLCH by scripts/generate-color-primitives.mjs — do not hand-edit. Primitives are never referenced by components; components read semantic tokens.",
  };

  for (const [family, ramp] of Object.entries(ramps)) {
    const { hue, maxChroma } = COLOR_FAMILIES[family];
    color[family] = {
      $type: "color",
      $description: `${family} ramp — OKLCH hue ${hue}, peak chroma ${maxChroma}.`,
    };
    for (const [step, hex] of Object.entries(ramp)) {
      color[family][step] = { $value: hex };
    }
  }

  // Pure white is a surface in its own right, not "the absence of colour".
  // It sits in the neutral family as step 0 so semantic tokens can reference
  // it the same way they reference every other neutral.
  color.neutral["0"] = {
    $value: "#ffffff",
    $description: "Pure white. The default light-theme surface colour.",
  };

  return { color };
}

const json = JSON.stringify(buildColorPrimitives(), null, 2) + "\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(COLOR_PRIMITIVE_PATH, json);
  const count = Object.values(generateRamps()).reduce((n, r) => n + Object.keys(r).length, 0) + 1;
  console.log(`Wrote ${count} colour primitives to src/primitive/color.json`);
}

export const colorPrimitiveJson = json;
