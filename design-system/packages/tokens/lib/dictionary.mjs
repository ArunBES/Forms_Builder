/**
 * Style Dictionary drives DTCG parsing, reference resolution and value
 * transformation; this module turns its output into a flat, theme-keyed model
 * that the formatters consume.
 *
 * One Style Dictionary run per theme, because the same semantic path resolves
 * to a different value in each theme — that is the entire point of the
 * semantic layer, and it is what makes "add a theme, change no component"
 * true.
 */
import StyleDictionary from "style-dictionary";
import { join } from "node:path";
import { SRC } from "./load.mjs";

/** camelCase composite parts (fontFamily) -> kebab, to match the naming grammar. */
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export const CSS_PREFIX = "ds";

/** `color.text.primary` -> `--ds-color-text-primary` */
export const cssVar = (path) => `--${CSS_PREFIX}-${path.split(".").map(kebab).join("-")}`;

function registerHooks() {
  if (registerHooks.done) return;

  StyleDictionary.registerTransform({
    name: "ds/name",
    type: "name",
    transform: (token) => token.path.map(kebab).join("."),
  });

  StyleDictionary.registerTransform({
    name: "ds/cubic-bezier",
    type: "value",
    filter: (token) => (token.$type ?? token.type) === "cubicBezier",
    transform: (token) => {
      const v = token.$value ?? token.value;
      return Array.isArray(v) ? `cubic-bezier(${v.join(", ")})` : v;
    },
  });

  StyleDictionary.registerTransform({
    name: "ds/shadow",
    type: "value",
    filter: (token) => (token.$type ?? token.type) === "shadow",
    transform: (token) => {
      const layers = token.$value ?? token.value;
      if (!Array.isArray(layers) || layers.length === 0) return "none";
      return layers
        .map((l) =>
          [l.offsetX, l.offsetY, l.blur, l.spread, l.color]
            .filter((p) => p !== undefined && p !== null && p !== "")
            .join(" "),
        )
        .join(", ");
    },
  });

  StyleDictionary.registerTransform({
    name: "ds/font-family",
    type: "value",
    filter: (token) => (token.$type ?? token.type) === "fontFamily",
    transform: (token) => {
      const v = token.$value ?? token.value;
      return Array.isArray(v) ? v.join(", ") : v;
    },
  });

  registerHooks.done = true;
}

/**
 * Build the flat model for one theme.
 * Returns Map(dotPath -> { value, type, layer, description, deprecated }).
 */
export async function buildTheme(themeName, srcDir = SRC) {
  registerHooks();

  const sd = new StyleDictionary({
    source: [
      join(srcDir, "primitive", "*.json"),
      join(srcDir, "semantic", "*.json"),
      join(srcDir, "component", "*.json"),
      join(srcDir, "theme", `${themeName}.json`),
    ],
    usesDtcg: true,
    log: { verbosity: "silent", warnings: "disabled" },
    platforms: {
      flat: {
        // `expand` splits composite typography into its parts, which is what a
        // CSS custom property consumer needs; shadows stay whole because a
        // box-shadow is one declaration.
        expand: { include: ["typography"] },
        transforms: ["ds/name", "ds/cubic-bezier", "ds/shadow", "ds/font-family"],
      },
    },
  });

  await sd.hasInitialized;
  const dictionary = await sd.getPlatformTokens("flat");

  const model = new Map();
  for (const token of dictionary.allTokens) {
    const path = token.name; // set by ds/name
    const filePath = token.filePath ?? "";
    const layer = filePath.includes(`${"/"}theme${"/"}`)
      ? "theme"
      : filePath.includes(`${"/"}semantic${"/"}`)
        ? "semantic"
        : filePath.includes(`${"/"}component${"/"}`)
          ? "component"
          : "primitive";

    // The pre-resolution value, kept so the CSS formatter can emit
    // `var(--ds-color-neutral-900)` rather than a flattened literal. That is
    // what lets a consumer override one primitive, and what lets the
    // reduced-motion block zero the duration primitives and have every
    // semantic duration follow.
    const original = token.original?.$value ?? token.original?.value;
    const ref = typeof original === "string" && /^\{[^{}]+\}$/.test(original.trim())
      ? original.trim().slice(1, -1)
      : null;

    model.set(path, {
      path,
      value: token.$value ?? token.value,
      original,
      ref,
      type: token.$type ?? token.type,
      description: token.$description ?? token.description,
      deprecated: (token.$deprecated ?? token.deprecated) === true,
      layer,
      cssVar: cssVar(path),
    });
  }
  return model;
}

/** Build every theme. Returns { themes: Map(name -> model), themeNames }. */
export async function buildAllThemes(themeNames, srcDir = SRC) {
  const themes = new Map();
  for (const name of themeNames) themes.set(name, await buildTheme(name, srcDir));
  return { themes, themeNames };
}

/**
 * Split a theme model into the parts that are the same in every theme and the
 * parts a theme reassigns. Only the second group belongs in a theme stylesheet
 * — a theme that also restated the invariant tokens would make "themes
 * override semantic tokens only" untrue in the output even though it is true
 * in the source.
 */
export function partition({ themes, themeNames }) {
  const base = themes.get(themeNames[0]);
  const themed = new Set();

  for (const path of base.keys()) {
    for (const name of themeNames.slice(1)) {
      const other = themes.get(name)?.get(path);
      if (!other || JSON.stringify(other.value) !== JSON.stringify(base.get(path).value)) {
        themed.add(path);
      }
    }
  }
  // Everything defined in a theme file is themed by definition, even if two
  // themes happen to agree on its value today (text.disabled, for instance).
  for (const [path, token] of base) if (token.layer === "theme") themed.add(path);

  const invariant = [...base.keys()].filter((p) => !themed.has(p));
  return { invariant, themed: [...themed].sort() };
}
