/**
 * Colour maths shared by the ramp generator and the contrast validator.
 *
 * Kept in one module deliberately: if the generator and the validator used
 * different implementations, the validator could pass values the generator
 * never actually produces.
 */

// --- OKLCH -> sRGB -------------------------------------------------------

function oklchToLinearSrgb(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const encodeGamma = (c) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/**
 * Convert OKLCH to a hex string, clamping chroma into sRGB by bisection so
 * that out-of-gamut requests degrade to the most saturated in-gamut colour
 * at the same lightness and hue, rather than clipping per channel.
 */
export function oklchToHex(L, C, H) {
  if (!inGamut(oklchToLinearSrgb(L, C, H))) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearSrgb(L, mid, H))) lo = mid;
      else hi = mid;
    }
    C = lo;
  }
  return (
    "#" +
    oklchToLinearSrgb(L, C, H)
      .map((v) => Math.round(Math.min(1, Math.max(0, encodeGamma(v))) * 255))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

// --- WCAG contrast -------------------------------------------------------

/** Parse #rgb, #rrggbb or #rrggbbaa into [r, g, b, a] with 0..1 channels. */
export function parseHex(hex) {
  const h = String(hex).trim();
  const m = /^#([0-9a-f]{3,8})$/i.exec(h);
  if (!m) throw new Error(`Not a hex colour: ${hex}`);
  let d = m[1];
  if (d.length === 3) d = [...d].map((c) => c + c).join("");
  if (d.length !== 6 && d.length !== 8) throw new Error(`Not a hex colour: ${hex}`);
  const n = (i) => parseInt(d.slice(i, i + 2), 16) / 255;
  return [n(0), n(2), n(4), d.length === 8 ? n(6) : 1];
}

export function relativeLuminance(hex) {
  const [r, g, b] = parseHex(hex)
    .slice(0, 3)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio. Order-independent. */
export function contrastRatio(a, b) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// --- Ramp definition -----------------------------------------------------

/**
 * Shared lightness curve for every family, with a chroma multiplier that
 * peaks mid-ramp. Because the curve is shared, step 500 of any family has the
 * same apparent lightness as step 500 of any other — which is what lets the
 * dark theme remap semantic roles between families without re-checking every
 * pairing by hand.
 */
export const RAMP_STEPS = [
  [50, 0.975, 0.25],
  [100, 0.945, 0.45],
  [200, 0.9, 0.7],
  [300, 0.84, 0.9],
  [400, 0.75, 1.0],
  [500, 0.66, 1.0],
  [600, 0.58, 0.95],
  [700, 0.5, 0.85],
  [800, 0.42, 0.7],
  [900, 0.34, 0.55],
  [950, 0.26, 0.42],
];

/** Hue and peak chroma per family. See docs/design/DESIGN_LANGUAGE.md. */
export const COLOR_FAMILIES = {
  brand: { hue: 268, maxChroma: 0.185 },
  neutral: { hue: 268, maxChroma: 0.022 },
  green: { hue: 152, maxChroma: 0.145 },
  amber: { hue: 78, maxChroma: 0.155 },
  red: { hue: 27, maxChroma: 0.185 },
  cyan: { hue: 215, maxChroma: 0.13 },
};

/** Build every family's ramp. Deterministic — same input, same hexes. */
export function generateRamps() {
  const out = {};
  for (const [name, { hue, maxChroma }] of Object.entries(COLOR_FAMILIES)) {
    out[name] = {};
    for (const [step, L, chromaScale] of RAMP_STEPS) {
      out[name][step] = oklchToHex(L, maxChroma * chromaScale, hue);
    }
  }
  return out;
}
