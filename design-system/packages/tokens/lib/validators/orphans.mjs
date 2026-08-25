/**
 * Semantic tokens nothing references. A warning, never an error: in Phase 1
 * no components exist yet, so most semantic tokens are legitimately unreferenced.
 * The signal becomes meaningful once @ds/styles consumes them.
 */
import { referencesIn } from "../load.mjs";

export function validateOrphans({ tokens, themes }) {
  const errors = [];
  const warnings = [];

  const referenced = new Set();
  const collect = (token) => referencesIn(token.value).forEach((r) => referenced.add(r));
  for (const token of tokens.values()) collect(token);
  for (const themeTokens of themes.values()) for (const token of themeTokens.values()) collect(token);

  for (const token of tokens.values()) {
    if (token.layer !== "primitive") continue;
    if (!referenced.has(token.path)) {
      warnings.push(`${token.path} — primitive is not referenced by any semantic token`);
    }
  }

  return { errors, warnings };
}
