/**
 * The committed colour primitives must match what the generator produces.
 *
 * src/primitive/color.json is generated but committed, because reviewers must
 * be able to read token source. That combination only stays honest if
 * hand-editing is detectable.
 */
import { readFileSync } from "node:fs";
import { colorPrimitiveJson, COLOR_PRIMITIVE_PATH } from "../../scripts/generate-color-primitives.mjs";

export function validateGenerated() {
  const errors = [];
  const warnings = [];

  const onDisk = readFileSync(COLOR_PRIMITIVE_PATH, "utf8");
  if (onDisk !== colorPrimitiveJson) {
    errors.push(
      "src/primitive/color.json does not match the output of " +
        "scripts/generate-color-primitives.mjs. The colour ramps are generated — " +
        "change the hue or the curve in lib/color.mjs and run `npm run generate:color`, " +
        "rather than editing hex values by hand.",
    );
  }

  return { errors, warnings };
}
