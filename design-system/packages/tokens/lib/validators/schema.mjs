/**
 * DTCG structural and per-type value validation.
 *
 * The most valuable rule here is "a token may not also be a group": that
 * ambiguity is exactly what `color.action.primary.background` with both a
 * $value and a `.hover` child would have created, and it is silently
 * tolerated by some tooling.
 */
import { walkTokens, DTCG_KEYS } from "../load.mjs";

const DIMENSION = /^-?(\d+(\.\d+)?)(px|rem|em|%|vh|vw|ch)$|^0$/;
const DURATION = /^\d+(\.\d+)?(ms|s)$/;
const COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$|^rgba?\(/i;

const TYPE_CHECKS = {
  color: (v) => (COLOR.test(v) ? null : "expected a hex or rgb()/rgba() colour"),
  dimension: (v) => (DIMENSION.test(String(v)) ? null : "expected a length such as 16px, 1rem or 0"),
  duration: (v) => (DURATION.test(String(v)) ? null : "expected a duration such as 200ms"),
  number: (v) => (typeof v === "number" ? null : "expected a number"),
  fontWeight: (v) =>
    typeof v === "number" || typeof v === "string" ? null : "expected a number or keyword",
  fontFamily: (v) =>
    typeof v === "string" || Array.isArray(v) ? null : "expected a string or array",
  cubicBezier: (v) =>
    Array.isArray(v) && v.length === 4 && v.every((n) => typeof n === "number")
      ? null
      : "expected an array of four numbers",
  shadow: (v) => {
    if (!Array.isArray(v)) return "expected an array of shadow layers (use [] for none)";
    for (const layer of v) {
      if (!layer || typeof layer !== "object") return "each shadow layer must be an object";
      for (const key of ["color", "offsetX", "offsetY", "blur"]) {
        if (!Object.hasOwn(layer, key)) return `shadow layer is missing "${key}"`;
      }
    }
    return null;
  },
  typography: (v) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) return "expected an object";
    const required = ["fontFamily", "fontSize", "fontWeight", "lineHeight"];
    const missing = required.filter((k) => !Object.hasOwn(v, k));
    return missing.length ? `missing ${missing.join(", ")}` : null;
  },
};

export const KNOWN_TYPES = new Set(Object.keys(TYPE_CHECKS));

export function validateSchema({ files }) {
  const errors = [];
  const warnings = [];

  for (const file of files) {
    const at = (path) => `${file.relative}: ${path || "(root)"}`;

    const checkKeys = (node, path) => {
      for (const key of Object.keys(node)) {
        if (key.startsWith("$") && !DTCG_KEYS.has(key)) {
          errors.push(`${at(path)} — unknown DTCG key "${key}"`);
        }
        if (!key.startsWith("$") && key.includes(".")) {
          errors.push(`${at(path)} — token name "${key}" contains a dot, which would break reference syntax`);
        }
      }
    };

    walkTokens(file.doc, {
      // A node carrying $value is classified as a token, so "a group with a
      // $value" surfaces below as the token-with-children error, which names
      // the fix. There is nothing extra to check here.
      onGroup: ({ path, node }) => checkKeys(node, path),
      onToken: ({ path, node, type }) => {
        checkKeys(node, path);

        // A token that also has children is ambiguous: is `x` a value or a
        // namespace? DTCG says it cannot be both.
        const children = Object.keys(node).filter((k) => !k.startsWith("$"));
        if (children.length) {
          errors.push(
            `${at(path)} — a token with $value must not also contain child tokens (${children.join(", ")}). ` +
              `Make it a group and name the rest state explicitly, e.g. "${path}.default".`,
          );
        }

        if (!type) {
          errors.push(`${at(path)} — no $type, and none inherited from an ancestor group`);
          return;
        }
        if (!TYPE_CHECKS[type]) {
          errors.push(`${at(path)} — unknown $type "${type}"`);
          return;
        }

        // References are checked by the reference validator; a value that is
        // or contains one cannot be type-checked until it resolves.
        const raw = JSON.stringify(node.$value);
        if (raw.includes("{")) return;

        const problem = TYPE_CHECKS[type](node.$value);
        if (problem) {
          errors.push(`${at(path)} — invalid ${type} value (${problem}): ${raw}`);
        }
      },
    });
  }

  return { errors, warnings };
}
