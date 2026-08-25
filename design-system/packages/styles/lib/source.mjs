/**
 * Reads the CSS source and gives the validators a PostCSS AST to work on.
 *
 * A real parser rather than regexes: the difference matters for the escape
 * hatch, which has to know whether a `ds-allow` comment sits on the same line
 * as the declaration it excuses.
 */
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import postcss from "postcss";

const here = dirname(fileURLToPath(import.meta.url));
export const SRC = join(here, "..", "src");
export const DIST = join(here, "..", "dist");

/**
 * Build order. The layer declaration must come first so that cascade layer
 * order is fixed before any rule lands in a layer.
 */
export const SOURCE_ORDER = [
  "layers.css",
  "reset.css",
  "base.css",
  "primitives/scales.css",
  "primitives/layout.css",
  "primitives/content.css",
  "components/button.css",
  "components/link.css",
  "components/badge.css",
  "components/avatar.css",
  "components/spinner.css",
  "components/card.css",
  "components/alert.css",
  "components/navigation.css",
  "utilities.css",
];

export function loadSource(srcDir = SRC) {
  return SOURCE_ORDER.map((name) => {
    const path = join(srcDir, name);
    if (!existsSync(path)) throw new Error(`Missing CSS source: ${name}`);
    const css = readFileSync(path, "utf8");
    return { name, path, css, root: postcss.parse(css, { from: path }) };
  });
}

/** The resolved token set that @ds/tokens publishes. */
export async function loadTokenNames() {
  const tokens = await import("@ds/tokens");
  const names = new Set();
  const add = (path) => names.add(`--ds-${path.split(".").join("-")}`);
  Object.keys(tokens.tokens).forEach(add);
  for (const theme of Object.values(tokens.themes)) Object.keys(theme).forEach(add);
  return names;
}

const ALLOW = /^\s*ds-allow\s*:\s*(.+)$/;

/**
 * Is this declaration excused by a `ds-allow: reason` comment on the same
 * line, or on the line directly above?
 *
 * A reason is mandatory. That is the whole point: a hardcoded value is
 * permitted, but only where someone has written down why.
 */
export function allowanceFor(decl) {
  const line = decl.source?.start?.line;
  if (!line || !decl.parent) return null;

  for (const node of decl.parent.nodes) {
    if (node.type !== "comment") continue;
    const match = ALLOW.exec(node.text);
    if (!match) continue;
    const commentLine = node.source?.start?.line;
    if (commentLine === line || commentLine === line - 1) {
      return match[1].trim();
    }
  }
  return null;
}

/** Walk every declaration in a file, with its enclosing @layer name. */
export function walkDeclarations(root, visit) {
  root.walkDecls((decl) => {
    let layer = null;
    for (let node = decl.parent; node; node = node.parent) {
      if (node.type === "atrule" && node.name === "layer" && node.params) {
        layer = node.params;
        break;
      }
    }
    visit(decl, { layer });
  });
}
