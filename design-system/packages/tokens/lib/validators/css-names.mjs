/**
 * Two token paths must not flatten to the same CSS custom property name.
 *
 * Paths are hierarchical; CSS custom properties are flat. `border-width.thin`
 * and `border.width.thin` are distinct tokens that would both emit
 * `--ds-border-width-thin`, with the later one silently winning. Nothing else
 * in the pipeline would notice.
 */
export function cssVarName(path, prefix = "ds") {
  return `--${prefix}-${path.split(".").join("-")}`;
}

export function validateCssNames({ tokens, themes }) {
  const errors = [];
  const warnings = [];
  const seen = new Map();

  const register = (token) => {
    const name = cssVarName(token.path);
    // Theme tokens intentionally share names across themes — that is what
    // makes theming work — so only the first theme registers them.
    const existing = seen.get(name);
    if (existing && existing.path !== token.path) {
      errors.push(
        `${token.file.relative}: ${token.path} and ${existing.path} both flatten to ${name}. ` +
          `Rename one — CSS custom properties have no hierarchy.`,
      );
      return;
    }
    if (!existing) seen.set(name, token);
  };

  for (const token of tokens.values()) register(token);
  for (const themeTokens of themes.values()) for (const token of themeTokens.values()) register(token);

  return { errors, warnings };
}
