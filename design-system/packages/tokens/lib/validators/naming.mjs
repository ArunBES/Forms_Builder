/**
 * The naming grammar from docs/tokens/NAMING.md, enforced mechanically.
 *
 * Naming drift is unrecoverable at scale: by the time it is noticed, the
 * inconsistent names are public API.
 */
const SEGMENT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const STATES = new Set([
  "hover",
  "active",
  "focus",
  "disabled",
  "selected",
  "visited",
  "pressed",
  "checked",
  "expanded",
  "collapsed",
]);

/**
 * Appearance words are banned in semantic and theme tokens: a name like
 * `color.text.dark-grey` becomes a lie the moment a second theme exists.
 * They are fine in primitives, whose whole job is to name a value.
 */
const APPEARANCE_WORDS = new Set([
  "red", "green", "blue", "yellow", "orange", "purple", "pink", "cyan",
  "grey", "gray", "black", "white", "brown", "teal", "indigo", "violet",
  "amber", "dark", "light",
]);

const ABBREVIATIONS = {
  bg: "background",
  fg: "foreground",
  clr: "color",
  txt: "text",
  btn: "button",
  bdr: "border",
  sec: "secondary",
  pri: "primary",
};

const SIZE_SUFFIXES = new Set(["xs", "sm", "md", "lg", "xl", "xxl"]);

export function validateNaming({ tokens, themes }) {
  const errors = [];
  const warnings = [];

  const check = (token) => {
    const { segments, path, file, layer } = token;
    const where = `${file.relative}: ${path}`;

    for (const seg of segments) {
      if (!SEGMENT.test(seg)) {
        errors.push(
          `${where} — segment "${seg}" must be lowercase alphanumeric, hyphen-separated`,
        );
      }
      if (ABBREVIATIONS[seg]) {
        errors.push(`${where} — do not abbreviate: use "${ABBREVIATIONS[seg]}" instead of "${seg}"`);
      }
    }

    // State must be the final segment, so every state of a property sorts
    // together and a missing state is visible at a glance.
    segments.forEach((seg, i) => {
      if (STATES.has(seg) && i !== segments.length - 1) {
        errors.push(
          `${where} — state "${seg}" must be the last segment (found at position ${i + 1})`,
        );
      }
    });

    if (layer !== "primitive") {
      for (const seg of segments) {
        if (SIZE_SUFFIXES.has(seg)) continue;
        for (const word of seg.split("-")) {
          if (APPEARANCE_WORDS.has(word)) {
            errors.push(
              `${where} — "${word}" names an appearance. ${layer} tokens must name a role, ` +
                `because an appearance-based name stops being true in another theme.`,
            );
          }
        }
      }
      // Ordinals invite "what happened to surface-3?"
      const trailingNumber = segments.at(-1);
      if (/^\d+$/.test(trailingNumber) && !/^(heading|level)$/.test(segments.at(-2) ?? "")) {
        warnings.push(
          `${where} — numeric final segment in a ${layer} token; prefer a named role`,
        );
      }
    }
  };

  for (const token of tokens.values()) check(token);
  for (const themeTokens of themes.values()) for (const token of themeTokens.values()) check(token);

  return { errors, warnings };
}
