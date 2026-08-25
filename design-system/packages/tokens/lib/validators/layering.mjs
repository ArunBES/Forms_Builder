/**
 * The layering rule *is* the architecture: primitive -> semantic -> component,
 * never skipping. Unenforced, it decays one convenient reference at a time,
 * and a component that reaches past the semantic layer has quietly opted out
 * of theming.
 */
import { referencesIn, isPureReference } from "../load.mjs";

/** Which layer does a token path belong to, judged by where it is defined? */
function layerOfTarget(path, { tokens, themes }) {
  for (const themeTokens of themes.values()) {
    if (themeTokens.has(path)) return "theme";
  }
  return tokens.get(path)?.layer;
}

export function validateLayering(model) {
  const errors = [];
  const warnings = [];
  const { tokens, themes } = model;

  const check = (token) => {
    const where = `${token.file.relative}: ${token.path}`;
    const refs = referencesIn(token.value);

    if (token.layer === "primitive") {
      if (refs.length) {
        errors.push(
          `${where} — a primitive must hold a raw value, not a reference. ` +
            `Primitives are the bottom of the stack.`,
        );
      }
      return;
    }

    // Semantic and theme tokens name a role; they must point at something,
    // never hold a literal, or the value becomes invisible to theming.
    //
    // Component tokens are the documented exception, but only for dimensions:
    // `button.height.md = 40px` is a real component-specific decision with no
    // semantic equivalent, whereas a raw colour would bypass theming entirely.
    if (!refs.length) {
      const isComponentDimension = token.layer === "component" && token.type !== "color";
      if (!isComponentDimension) {
        errors.push(
          `${where} — a ${token.layer} token must reference a primitive or another ` +
            `semantic token, never hold a raw value (found ${JSON.stringify(token.value)})` +
            (token.layer === "component"
              ? ". A component colour must go through the semantic layer so themes can reach it."
              : ""),
        );
      }
      return;
    }

    if (token.layer === "component") {
      for (const ref of refs) {
        if (layerOfTarget(ref, model) === "primitive") {
          errors.push(
            `${where} — component token references the primitive {${ref}}, skipping the ` +
              `semantic layer. Reference a semantic token so themes can reach it.`,
          );
        }
      }
    }
  };

  for (const token of tokens.values()) check(token);
  for (const themeTokens of themes.values()) for (const token of themeTokens.values()) check(token);

  return { errors, warnings };
}
