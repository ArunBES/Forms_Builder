import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadSource } from "../lib/load.mjs";

/**
 * Write a throwaway token source tree and load it.
 *
 * Negative fixtures matter more than positive ones here: a validator that
 * cannot be made to fail is not protecting anything.
 */
export function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), "ds-tokens-"));
  for (const [relative, doc] of Object.entries(files)) {
    const target = join(dir, relative);
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, typeof doc === "string" ? doc : JSON.stringify(doc, null, 2));
  }
  const model = loadSource(dir);
  return { dir, model, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/** A minimal but valid source tree, to be broken one way per test. */
export const VALID = () => ({
  "primitive/color.json": {
    color: {
      neutral: { $type: "color", 0: { $value: "#ffffff" }, 900: { $value: "#35383e" } },
    },
  },
  "primitive/dimension.json": {
    space: { $type: "dimension", 0: { $value: "0" }, 4: { $value: "16px" } },
  },
  "semantic/space.json": {
    space: { $type: "dimension", inset: { md: { $value: "{space.4}" } } },
  },
  "theme/light.json": {
    color: {
      $type: "color",
      text: { primary: { $value: "{color.neutral.900}" } },
      background: { surface: { $value: "{color.neutral.0}" } },
    },
  },
  "theme/dark.json": {
    color: {
      $type: "color",
      text: { primary: { $value: "{color.neutral.0}" } },
      background: { surface: { $value: "{color.neutral.900}" } },
    },
  },
  "themes.json": { default: "light", order: ["light", "dark"] },
});
