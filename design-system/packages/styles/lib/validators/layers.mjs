/**
 * Cascade layer discipline.
 *
 * The override story in ADR-0004 — "a consumer's unlayered CSS beats ours,
 * without specificity fights and without !important" — is only true if every
 * rule we ship is actually inside a `ds.*` layer. One stray unlayered rule
 * silently outranks the entire rest of the stylesheet.
 */
export const EXPECTED_LAYER_ORDER = [
  "ds.reset",
  "ds.base",
  "ds.theme",
  "ds.components",
  "ds.utilities",
];

/**
 * Layers this package fills today. `ds.theme` stays empty on purpose: themes
 * reassign semantic tokens in @ds/tokens and must never contain component
 * selectors (ADR-0003), so a rule landing there is always a mistake.
 */
const FILLED_LAYERS = new Set(["ds.reset", "ds.base", "ds.components", "ds.utilities"]);

export function validateLayers(files) {
  const errors = [];
  const warnings = [];

  const declaration = files
    .flatMap((file) => file.root.nodes.map((node) => ({ file, node })))
    .find(({ node }) => node.type === "atrule" && node.name === "layer" && !node.nodes);

  if (!declaration) {
    errors.push(
      "No `@layer` order declaration found. Layer order is fixed by the first " +
        "declaration the browser sees, so it must be stated explicitly and first.",
    );
  } else {
    const declared = declaration.node.params.split(",").map((s) => s.trim());
    if (declared.join(",") !== EXPECTED_LAYER_ORDER.join(",")) {
      errors.push(
        `Layer order is "${declared.join(", ")}" but must be ` +
          `"${EXPECTED_LAYER_ORDER.join(", ")}". Reordering layers after release ` +
          `would silently change precedence in every consuming application.`,
      );
    }
    if (files[0].name !== "layers.css" || declaration.file.name !== "layers.css") {
      errors.push("The layer declaration must be the first thing in the build order.");
    }
  }

  // Every rule must sit inside a ds.* layer.
  for (const file of files) {
    file.root.walkRules((rule) => {
      let layer = null;
      for (let node = rule.parent; node; node = node.parent) {
        if (node.type === "atrule" && node.name === "layer" && node.params) {
          layer = node.params;
          break;
        }
      }

      const line = rule.source?.start?.line ?? 0;
      if (!layer) {
        errors.push(
          `${file.name}:${line} — rule \`${rule.selector}\` is not inside a @layer. ` +
            `Unlayered CSS outranks every layer, so it would beat the rest of the system.`,
        );
        return;
      }
      if (!EXPECTED_LAYER_ORDER.includes(layer)) {
        errors.push(`${file.name}:${line} — unknown layer "${layer}"`);
        return;
      }
      if (!FILLED_LAYERS.has(layer)) {
        errors.push(
          `${file.name}:${line} — rule is in "${layer}", which @ds/styles does not fill. ` +
            `Themes reassign semantic tokens in @ds/tokens; a component selector in ` +
            `ds.theme would break "themes override tokens, never component styles".`,
        );
      }
    });
  }

  return { errors, warnings };
}
