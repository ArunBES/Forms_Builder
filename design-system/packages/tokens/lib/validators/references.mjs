/**
 * Every {reference} resolves, in every theme, with no cycles.
 *
 * Unresolved references are the failure mode that does the most damage
 * quietly: Style Dictionary emits them as literal "{color.brand.750}" strings,
 * which are valid CSS syntax and simply render as nothing.
 */
import { referencesIn, resolveValue } from "../load.mjs";

export function validateReferences(model) {
  const errors = [];
  const warnings = [];
  const { tokens, themes, themeNames } = model;

  const check = (token, themeName) => {
    const refs = referencesIn(token.value);
    for (const ref of refs) {
      const target = themes.get(themeName)?.get(ref) ?? tokens.get(ref);
      if (!target) {
        errors.push(
          `${token.file.relative}: ${token.path} — unresolved reference {${ref}}` +
            (themeName ? ` in theme "${themeName}"` : ""),
        );
      }
    }
    if (!refs.length) return;
    try {
      resolveValue(token.value, model, themeName);
    } catch (err) {
      if (!/unresolved reference/.test(err.message)) {
        errors.push(`${token.file.relative}: ${token.path} — ${err.message}`);
      }
    }
  };

  // Theme-invariant tokens must resolve under every theme, since a semantic
  // alias may point at something a theme redefines.
  for (const themeName of themeNames.length ? themeNames : [undefined]) {
    for (const token of tokens.values()) check(token, themeName);
    if (themeName) for (const token of themes.get(themeName).values()) check(token, themeName);
  }

  return { errors, warnings };
}
