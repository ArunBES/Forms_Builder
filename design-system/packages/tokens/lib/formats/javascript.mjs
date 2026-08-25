/**
 * JavaScript, TypeScript and declaration outputs.
 *
 * The union types are the point: `SpaceToken` is the set of real spacing
 * token names, so a component prop typed `space: SpaceToken` turns
 * "no hardcoded design values" into a compile error rather than a
 * code-review opinion.
 */
import { fileHeader } from "./header.mjs";

const quote = (v) => JSON.stringify(v);

/** Families that are worth their own union type for prop typing. */
const UNION_FAMILIES = {
  ColorToken: (p) => p.startsWith("color."),
  SpaceToken: (p) => p.startsWith("space."),
  RadiusToken: (p) => p.startsWith("radius."),
  FontSizeToken: (p) => p.startsWith("font.size."),
  ElevationToken: (p) => p.startsWith("elevation."),
  DurationToken: (p) => p.startsWith("duration."),
  EasingToken: (p) => p.startsWith("easing."),
  BreakpointToken: (p) => p.startsWith("breakpoint."),
  TypographyToken: (p) => p.startsWith("typography."),
};

function unions(paths) {
  const out = [];
  for (const [name, match] of Object.entries(UNION_FAMILIES)) {
    const members = paths.filter(match);
    if (!members.length) continue;
    out.push(`export type ${name} =\n${members.map((p) => `  | ${quote(p)}`).join("\n")};`);
  }
  return out;
}

function body({ themes, themeNames }, { invariant, themed }, { typed }) {
  const base = themes.get(themeNames[0]);
  const all = [...invariant, ...themed];
  const t = (s) => (typed ? s : "");

  const lines = [];

  lines.push("/** Tokens with the same value in every theme. */");
  lines.push(`export const tokens${t(": Record<string, string>")} = {`);
  for (const path of invariant) lines.push(`  ${quote(path)}: ${quote(String(base.get(path).value))},`);
  lines.push("};", "");

  lines.push("/** Semantic tokens that each theme reassigns. */");
  lines.push(`export const themes${t(": Record<ThemeName, Record<string, string>>")} = {`);
  for (const name of themeNames) {
    lines.push(`  ${quote(name)}: {`);
    for (const path of themed) lines.push(`    ${quote(path)}: ${quote(String(themes.get(name).get(path).value))},`);
    lines.push("  },");
  }
  lines.push("};", "");

  lines.push(`export const themeNames${t(": readonly ThemeName[]")} = ${quote(themeNames)}${t(" as const")};`);
  lines.push("");
  lines.push("/** `color.text.primary` -> `--ds-color-text-primary` */");
  lines.push(
    `export function cssVar(token${t(": string")})${t(": string")} {\n` +
      "  return `--ds-${token.split(\".\").join(\"-\")}`;\n}",
  );
  lines.push("");
  lines.push("/** `color.text.primary` -> `var(--ds-color-text-primary)` */");
  lines.push(
    `export function cssRef(token${t(": string")}, fallback${t("?: string")})${t(": string")} {\n` +
      "  return fallback ? `var(${cssVar(token)}, ${fallback})` : `var(${cssVar(token)})`;\n}",
  );
  lines.push("");
  lines.push("/**");
  lines.push(" * Resolved value of a token in a given theme.");
  lines.push(" * Prefer cssRef() in the browser — it keeps runtime theming; this is for");
  lines.push(" * tests, documentation and build-time computation.");
  lines.push(" */");
  lines.push(
    `export function resolve(token${t(": string")}, theme${t(": ThemeName")} = ${quote(themeNames[0])})${t(": string | undefined")} {\n` +
      "  return themes[theme]?.[token] ?? tokens[token];\n}",
  );

  return lines.join("\n");
}

export function renderJs(model, partitioned) {
  return (
    fileHeader("Design tokens as ESM. Resolved values, keyed by token path.", "line") +
    "\n" +
    body(model, partitioned, { typed: false }) +
    "\n"
  );
}

export function renderTs(model, partitioned) {
  const all = [...partitioned.invariant, ...partitioned.themed];
  return (
    fileHeader("Design tokens as TypeScript source, with literal union types.", "line") +
    "\n" +
    `export type ThemeName = ${model.themeNames.map(quote).join(" | ")};\n\n` +
    `export type TokenName =\n${all.map((p) => `  | ${quote(p)}`).join("\n")};\n\n` +
    unions(all).join("\n\n") +
    "\n\n" +
    body(model, partitioned, { typed: true }) +
    "\n"
  );
}

export function renderDts(model, partitioned) {
  const all = [...partitioned.invariant, ...partitioned.themed];
  return (
    fileHeader("Type declarations for the design tokens.", "line") +
    "\n" +
    `export type ThemeName = ${model.themeNames.map(quote).join(" | ")};\n\n` +
    `export type TokenName =\n${all.map((p) => `  | ${quote(p)}`).join("\n")};\n\n` +
    unions(all).join("\n\n") +
    "\n\n" +
    [
      "export declare const tokens: Record<string, string>;",
      "export declare const themes: Record<ThemeName, Record<string, string>>;",
      "export declare const themeNames: readonly ThemeName[];",
      "export declare function cssVar(token: string): string;",
      "export declare function cssRef(token: string, fallback?: string): string;",
      "export declare function resolve(token: string, theme?: ThemeName): string | undefined;",
    ].join("\n") +
    "\n"
  );
}
