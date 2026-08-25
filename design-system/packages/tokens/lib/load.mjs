/**
 * Loads the DTCG token source into a flat, inspectable model.
 *
 * The validators work on this model rather than on Style Dictionary's
 * post-resolution output, because most of what they check — references,
 * layering, level-skipping — is only visible *before* resolution.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const SRC = join(here, "..", "src");

export const DTCG_KEYS = new Set([
  "$value",
  "$type",
  "$description",
  "$extensions",
  "$deprecated",
]);

/** Layers, in dependency order. A layer may only reference layers before it. */
export const LAYERS = ["primitive", "semantic", "theme", "component"];

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

/**
 * Theme order, default first. Read from src/themes.json rather than sorted,
 * because the first theme is emitted on :root — which theme that is must be a
 * decision, not a consequence of how the names happen to sort.
 */
export function orderThemes(srcDir, themes) {
  const names = [...themes.keys()];
  const manifestPath = join(srcDir, "themes.json");
  if (!existsSync(manifestPath)) return names.sort();

  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const order = manifest.order ?? [];
  const dflt = manifest.default;

  const known = order.filter((n) => themes.has(n));
  const rest = names.filter((n) => !known.includes(n)).sort();
  const ordered = [...known, ...rest];

  if (dflt && ordered[0] !== dflt) {
    const i = ordered.indexOf(dflt);
    if (i > 0) ordered.splice(0, 0, ...ordered.splice(i, 1));
  }
  return ordered;
}

const jsonFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .sort()
        .map((f) => ({ name: basename(f, ".json"), path: join(dir, f) }))
    : [];

/**
 * Walk a DTCG document, calling visit() for every token (a node with $value)
 * and group() for every group. $type is inherited from the nearest ancestor
 * that declares one, per the DTCG spec.
 */
export function walkTokens(doc, { onToken, onGroup } = {}, path = [], inheritedType) {
  const type = doc.$type ?? inheritedType;

  if (Object.hasOwn(doc, "$value")) {
    onToken?.({ path: path.join("."), node: doc, type, segments: [...path] });
    return;
  }

  if (path.length) onGroup?.({ path: path.join("."), node: doc, type });

  for (const [key, child] of Object.entries(doc)) {
    if (key.startsWith("$")) continue;
    if (child && typeof child === "object" && !Array.isArray(child)) {
      walkTokens(child, { onToken, onGroup }, [...path, key], type);
    }
  }
}

/**
 * Build the full source model.
 *
 * Returns:
 *   files    — every source file, with its layer and parsed document
 *   tokens   — Map(path -> token) for layer-invariant tokens (primitive, semantic)
 *   themes   — Map(themeName -> Map(path -> token))
 *   themeNames
 */
export function loadSource(srcDir = SRC) {
  const files = [];
  const tokens = new Map();
  const themes = new Map();

  for (const layer of LAYERS) {
    for (const { name, path } of jsonFiles(join(srcDir, layer))) {
      let doc;
      try {
        doc = readJson(path);
      } catch (cause) {
        throw new Error(`Cannot parse ${layer}/${name}.json: ${cause.message}`);
      }
      const file = { layer, name, path, doc, relative: `${layer}/${name}.json` };
      files.push(file);

      const target =
        layer === "theme"
          ? (themes.set(name, themes.get(name) ?? new Map()), themes.get(name))
          : tokens;

      walkTokens(doc, {
        onToken: ({ path: tokenPath, node, type, segments }) => {
          target.set(tokenPath, {
            path: tokenPath,
            segments,
            value: node.$value,
            type,
            description: node.$description,
            deprecated: node.$deprecated === true,
            extensions: node.$extensions,
            layer,
            file,
            node,
          });
        },
      });
    }
  }

  return { files, tokens, themes, themeNames: orderThemes(srcDir, themes) };
}

// --- references ----------------------------------------------------------

const REF = /\{([^{}]+)\}/g;

/** Every `{token.path}` reference inside a value, at any depth. */
export function referencesIn(value) {
  const found = [];
  const visit = (v) => {
    if (typeof v === "string") {
      for (const m of v.matchAll(REF)) found.push(m[1]);
    } else if (Array.isArray(v)) {
      v.forEach(visit);
    } else if (v && typeof v === "object") {
      Object.values(v).forEach(visit);
    }
  };
  visit(value);
  return found;
}

/** True when a value is exactly one reference and nothing else. */
export const isPureReference = (value) =>
  typeof value === "string" && /^\{[^{}]+\}$/.test(value.trim());

/**
 * Resolve a value against the source model for one theme.
 * Throws on an unresolvable reference or a cycle.
 */
export function resolveValue(value, { tokens, themes }, themeName, seen = new Set()) {
  const themeTokens = themes.get(themeName);

  const lookup = (path) => themeTokens?.get(path) ?? tokens.get(path);

  const resolveString = (str) => {
    // A pure reference resolves to the target's *value* (which may itself be
    // an object or array), not to a string interpolation.
    const pure = /^\{([^{}]+)\}$/.exec(str.trim());
    if (pure) {
      const target = lookup(pure[1]);
      if (!target) throw new Error(`unresolved reference {${pure[1]}}`);
      if (seen.has(pure[1])) {
        throw new Error(`reference cycle: ${[...seen, pure[1]].join(" -> ")}`);
      }
      return resolveValue(target.value, { tokens, themes }, themeName, new Set([...seen, pure[1]]));
    }
    return str.replace(REF, (_, path) => {
      const target = lookup(path);
      if (!target) throw new Error(`unresolved reference {${path}}`);
      if (seen.has(path)) throw new Error(`reference cycle: ${[...seen, path].join(" -> ")}`);
      const resolved = resolveValue(target.value, { tokens, themes }, themeName, new Set([...seen, path]));
      return String(resolved);
    });
  };

  if (typeof value === "string") return resolveString(value);
  if (Array.isArray(value)) return value.map((v) => resolveValue(v, { tokens, themes }, themeName, seen));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolveValue(v, { tokens, themes }, themeName, seen)]),
    );
  }
  return value;
}
