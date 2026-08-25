/**
 * No hardcoded design values.
 *
 * The rule the whole system rests on (brief §33, Principle 3). A literal
 * colour, length or duration in CSS is a design decision that no token
 * governs, no theme reaches, and no contrast gate checks.
 *
 * An escape hatch exists, because occasionally a value genuinely is not a
 * design token — but it requires a written reason:
 *
 *     text-underline-offset: 0.15em; /* ds-allow: optical, not on the scale *\/
 */
import { walkDeclarations, allowanceFor } from "../source.mjs";

/* Colours: hex, or a functional notation with literal channels. */
const HEX = /#[0-9a-f]{3,8}\b/i;
const COLOR_FN = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i;

/* Named CSS colours that are unambiguously design decisions. */
const NAMED_COLORS =
  /\b(aqua|black|blue|brown|coral|crimson|cyan|fuchsia|gold|gray|grey|green|indigo|ivory|khaki|lime|magenta|maroon|navy|olive|orange|pink|purple|red|salmon|silver|tan|teal|tomato|violet|white|yellow)\b/i;

/*
 * Absolute and font-relative lengths, and times. Deliberately NOT flagged:
 * unitless numbers, percentages, viewport units, and the layout-relative
 * units (lh, ch, ex, cap) — those describe layout relationships rather than
 * design values, and there is no token that could express them.
 */
const DESIGN_LENGTH = /(^|[\s(,+\-*/])\d*\.?\d+(px|rem|em|pt|pc|cm|mm|in)\b/i;
const DURATION = /(^|[\s(,])\d*\.?\d+m?s\b/i;

/* Zero is dimensionless and carries no design decision. */
const isZero = (value) => /^0([a-z%]*)?$/i.test(value.trim());

/**
 * Strip `var(--ds-…)` references before testing, so a token's *name* can
 * never be mistaken for a literal, and a fallback inside var() is still seen.
 */
const withoutVarNames = (value) => value.replace(/var\(\s*--[a-z0-9-]+/gi, "var(");

const CHECKS = [
  ["a literal colour", (v) => HEX.test(v) || COLOR_FN.test(v) || NAMED_COLORS.test(v)],
  ["a hardcoded length", (v) => DESIGN_LENGTH.test(v)],
  ["a hardcoded duration", (v) => DURATION.test(v)],
];

export function validateHardcoded(files) {
  const errors = [];
  const warnings = [];
  const allowances = [];

  for (const file of files) {
    walkDeclarations(file.root, (decl) => {
      const line = decl.source?.start?.line ?? 0;
      const where = `${file.name}:${line}`;
      const value = withoutVarNames(decl.value);
      if (isZero(value)) return;

      const problems = CHECKS.filter(([, test]) => test(value)).map(([label]) => label);
      if (decl.important) problems.push("!important");

      if (!problems.length) return;

      const reason = allowanceFor(decl);
      if (reason) {
        allowances.push({ where, prop: decl.prop, value: decl.value, reason });
        return;
      }

      errors.push(
        `${where} — ${decl.prop}: ${decl.value} contains ${problems.join(" and ")}. ` +
          `Use a token, or add \`/* ds-allow: reason */\` if the value genuinely is not one.`,
      );
    });
  }

  return { errors, warnings, allowances };
}
