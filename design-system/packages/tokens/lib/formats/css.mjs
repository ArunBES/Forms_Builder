/**
 * CSS custom properties — the primary consumption mechanism.
 *
 * Two rules shape this output:
 *
 *  1. A token whose source value was a pure reference is emitted as
 *     `var(--ds-…)`, not as a flattened literal. That keeps the primitive ->
 *     semantic chain alive in the browser, so overriding one primitive
 *     cascades, DevTools shows the chain, and the reduced-motion block can
 *     zero four duration primitives instead of every duration in the system.
 *
 *  2. Theme stylesheets contain only the tokens a theme actually reassigns.
 *     A theme that restated the invariant tokens would make "themes override
 *     semantic tokens only" false in the output even though it is true in the
 *     source.
 */
import { cssVar } from "../dictionary.mjs";
import { fileHeader } from "./header.mjs";

const declaration = (token) =>
  `  ${token.cssVar}: ${token.ref ? `var(${cssVar(token.ref)})` : token.value};`;

/** Group by first path segment so the output is readable, not just correct. */
function grouped(model, paths) {
  const groups = new Map();
  for (const path of paths) {
    const family = path.split(".")[0];
    if (!groups.has(family)) groups.set(family, []);
    groups.get(family).push(model.get(path));
  }
  return groups;
}

function block(selector, model, paths, { extra = [], indentComment = true } = {}) {
  const out = [`${selector} {`];
  out.push(...extra.map((line) => `  ${line}`));
  let first = extra.length === 0;
  for (const [family, tokens] of grouped(model, paths)) {
    if (!first) out.push("");
    first = false;
    if (indentComment) out.push(`  /* ${family} */`);
    out.push(...tokens.map(declaration));
  }
  out.push("}");
  return out.join("\n");
}

/** `color-scheme` so native scrollbars, form controls and browser UI follow. */
const COLOR_SCHEME = { light: "light", dark: "dark" };

/**
 * The single stylesheet a consumer links to get a working, themeable system:
 * primitives, theme-invariant semantics, every theme, and reduced motion.
 */
export function renderTokensCss({ themes, themeNames }, { invariant, themed }) {
  const base = themes.get(themeNames[0]);
  const parts = [
    fileHeader(
      "Design tokens: primitives, theme-invariant semantics, and every theme.\n" +
        " * Link this one file and set data-ds-theme on any element to theme its subtree.\n" +
        " *\n" +
        " * Tokens are deliberately NOT inside a cascade layer: a consumer's own\n" +
        " * :root override should win without needing to know our layer order.",
    ),
    block(":root", base, invariant),
  ];

  for (const name of themeNames) {
    const model = themes.get(name);
    // :root carries the default theme so an unconfigured page is still correct.
    const selector =
      name === themeNames[0]
        ? `:root,\n[data-ds-theme="${name}"]`
        : `[data-ds-theme="${name}"]`;
    parts.push(
      `/* ${name} theme${name === themeNames[0] ? " (default)" : ""} */\n` +
        block(selector, model, themed, {
          extra: [`color-scheme: ${COLOR_SCHEME[name] ?? "normal"};`],
        }),
    );
  }

  parts.push(renderReducedMotion(base));
  return parts.join("\n\n") + "\n";
}

/**
 * Reduced motion is handled here, at the token layer, so that no component can
 * forget it. Only the duration primitives are zeroed — every semantic duration
 * references one of them, so they all follow.
 *
 * Easing is left alone: with a zero duration it has no effect, and zeroing it
 * would be noise.
 */
export function renderReducedMotion(model) {
  const durations = [...model.values()].filter(
    (t) => t.type === "duration" && t.layer === "primitive" && t.value !== "0ms",
  );
  return [
    "/*",
    " * Reduced motion, handled at the token layer so no component can forget it.",
    " * Zeroing the duration primitives is enough: every semantic duration",
    " * references one of them. State changes still happen — they happen instantly.",
    " */",
    "@media (prefers-reduced-motion: reduce) {",
    "  :root {",
    ...durations.map((t) => `    ${t.cssVar}: 0ms;`),
    "  }",
    "}",
  ].join("\n");
}

/** A standalone theme stylesheet, for consumers who ship only one theme. */
export function renderThemeCss(name, model, themed, { isDefault }) {
  const selector = isDefault ? `:root,\n[data-ds-theme="${name}"]` : `[data-ds-theme="${name}"]`;
  return (
    fileHeader(
      `The "${name}" theme: semantic token reassignments only.\n` +
        " * Requires tokens.css for the primitives these reference.",
    ) +
    "\n" +
    block(selector, model, themed, { extra: [`color-scheme: ${COLOR_SCHEME[name] ?? "normal"};`] }) +
    "\n"
  );
}

/**
 * Opt-in system-preference theming.
 *
 * The `:not([data-ds-theme="light"])` guard is what lets an explicit user
 * choice beat the OS preference in BOTH directions — a user on a dark OS can
 * still choose light. Forcing prefers-color-scheme would take that choice away,
 * so this ships as a separate file a consumer opts into.
 */
export function renderSystemPreferenceCss({ themes, themeNames }, themed) {
  const [light, dark] = themeNames;
  if (!dark) return null;
  const model = themes.get(dark);
  return (
    fileHeader(
      "Optional: follow the operating system's colour-scheme preference.\n" +
        " *\n" +
        " * Link this AFTER tokens.css. An explicit data-ds-theme always wins,\n" +
        " * in both directions — a user on a dark OS can still choose light.",
    ) +
    "\n@media (prefers-color-scheme: dark) {\n" +
    block(`  :root:not([data-ds-theme="${light}"])`, model, themed, {
      extra: [`color-scheme: ${COLOR_SCHEME[dark]};`],
    })
      .split("\n")
      .map((l) => (l.trim() ? `  ${l}` : l))
      .join("\n")
      .replace(/^ {4}:root/, "  :root") +
    "\n}\n"
  );
}
