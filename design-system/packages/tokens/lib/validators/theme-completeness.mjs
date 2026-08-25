/**
 * Every theme must define every semantic token that any theme defines.
 *
 * An omitted token does not error at runtime — the custom property simply
 * falls back to an inherited value or `unset`, which is the worst kind of
 * failure: plausible-looking output that is wrong in one theme only.
 */
export function validateThemeCompleteness({ themes, themeNames }) {
  const errors = [];
  const warnings = [];

  if (themeNames.length === 0) return { errors, warnings };
  if (themeNames.length === 1) {
    warnings.push(
      `Only one theme ("${themeNames[0]}") is defined, so completeness cannot be cross-checked`,
    );
    return { errors, warnings };
  }

  const union = new Set();
  for (const themeTokens of themes.values()) {
    for (const path of themeTokens.keys()) union.add(path);
  }

  for (const name of themeNames) {
    const themeTokens = themes.get(name);
    const missing = [...union].filter((p) => !themeTokens.has(p)).sort();
    for (const path of missing) {
      errors.push(`Theme "${name}" is missing ${path} — every theme must define every semantic token`);
    }
  }

  // A theme that redefines a primitive breaks the invariant that a primitive
  // means one value everywhere.
  for (const name of themeNames) {
    for (const token of themes.get(name).values()) {
      if (/^color\.(brand|neutral|green|amber|red|cyan)\.\d+$/.test(token.path)) {
        errors.push(
          `Theme "${name}" redefines the primitive ${token.path}. Themes override semantic ` +
            `tokens only — a primitive must mean the same value in every theme.`,
        );
      }
    }
  }

  return { errors, warnings };
}
