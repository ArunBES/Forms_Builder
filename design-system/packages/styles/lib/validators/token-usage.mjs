/**
 * Two cross-package rules that keep the layer model honest in CSS.
 *
 * 1. Every `var(--ds-…)` this package references must actually be published
 *    by @ds/tokens. Without this, a typo (`--ds-color-text-primry`) is silent:
 *    the property resolves to nothing and the element inherits, which usually
 *    looks *almost* right.
 *
 * 2. No primitive COLOUR token outside the theme layer. Colour is the
 *    theme-dependent family, so reading `--ds-color-brand-700` directly is how
 *    a rule quietly opts out of theming. Non-colour primitives (radius,
 *    spacing, duration) are theme-invariant and carry no such risk, so they
 *    are allowed — the rule is aimed at the actual failure mode rather than
 *    applied dogmatically.
 */
import { walkDeclarations, allowanceFor } from "../source.mjs";

const VAR_REF = /var\(\s*(--ds-[a-z0-9-]+)/g;

/** `--ds-color-brand-700`, `--ds-color-neutral-0` — a primitive ramp step. */
const PRIMITIVE_COLOR = /^--ds-color-(brand|neutral|green|amber|red|cyan)-\d+$/;

export function validateTokenUsage(files, { tokenNames }) {
  const errors = [];
  const warnings = [];
  const used = new Set();

  for (const file of files) {
    walkDeclarations(file.root, (decl) => {
      const line = decl.source?.start?.line ?? 0;
      const where = `${file.name}:${line}`;

      for (const match of decl.value.matchAll(VAR_REF)) {
        const name = match[1];
        used.add(name);

        if (!tokenNames.has(name)) {
          errors.push(
            `${where} — ${decl.prop} references ${name}, which @ds/tokens does not define. ` +
              `An undefined custom property resolves to nothing and the element silently inherits.`,
          );
          continue;
        }

        if (PRIMITIVE_COLOR.test(name) && !allowanceFor(decl)) {
          errors.push(
            `${where} — ${decl.prop} uses the primitive colour ${name}. ` +
              `Use a semantic token so the rule follows the theme, or add a ` +
              `\`/* ds-allow: reason */\` comment if it genuinely cannot.`,
          );
        }
      }
    });
  }

  return { errors, warnings, used };
}
