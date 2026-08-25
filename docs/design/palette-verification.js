#!/usr/bin/env node
/**
 * Phase 0 palette verification.
 *
 * Generates the proposed colour ramps in OKLCH and checks every documented
 * semantic pair against its WCAG 2.2 target, in light and dark themes.
 * Every hex and ratio in DESIGN_LANGUAGE.md is produced by this script.
 *
 * Run:  node docs/design/palette-verification.js
 * Exits non-zero if any documented pair fails its target.
 *
 * In Phase 1 this is replaced by the token pipeline's contrast validator,
 * which reads packages/tokens/src and runs in CI. This file exists so the
 * Phase 0 proposal can be independently reproduced before that pipeline
 * is built.
 */

// --- OKLCH -> sRGB -------------------------------------------------------
function oklchToLinearSrgb(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

const encodeGamma = (c) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Convert OKLCH to a hex string, clamping chroma into sRGB by bisection. */
function toHex(L, C, H) {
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
function relativeLuminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// --- Palette definition --------------------------------------------------
// Shared lightness curve; chroma multiplier peaks mid-ramp.
const STEPS = [
  [50, 0.975, 0.25], [100, 0.945, 0.45], [200, 0.9, 0.7], [300, 0.84, 0.9],
  [400, 0.75, 1.0], [500, 0.66, 1.0], [600, 0.58, 0.95], [700, 0.5, 0.85],
  [800, 0.42, 0.7], [900, 0.34, 0.55], [950, 0.26, 0.42],
];

const FAMILIES = {
  brand:   { hue: 268, maxChroma: 0.185 },
  neutral: { hue: 268, maxChroma: 0.022 },
  green:   { hue: 152, maxChroma: 0.145 },
  amber:   { hue: 78,  maxChroma: 0.155 },
  red:     { hue: 27,  maxChroma: 0.185 },
  cyan:    { hue: 215, maxChroma: 0.130 },
};

const palette = {};
for (const [name, { hue, maxChroma }] of Object.entries(FAMILIES)) {
  palette[name] = {};
  for (const [step, L, chromaScale] of STEPS) {
    palette[name][step] = toHex(L, maxChroma * chromaScale, hue);
  }
}
palette.neutral[0] = "#ffffff";

const token = (ref) => {
  const [family, step] = ref.split(".");
  const value = palette[family]?.[step];
  if (!value) throw new Error(`Unknown primitive token: ${ref}`);
  return value;
};

// --- Documented semantic pairs -------------------------------------------
// [label, lightForeground, lightBackground, darkForeground, darkBackground, minRatio]
const PAIRS = [
  ["text.primary on surface",          "neutral.900", "neutral.0",  "neutral.50",  "neutral.900", 4.5],
  ["text.secondary on surface",        "neutral.700", "neutral.0",  "neutral.300", "neutral.900", 4.5],
  ["text.link on surface",             "brand.700",   "neutral.0",  "brand.300",   "neutral.900", 4.5],
  ["action.primary label on fill",     "neutral.0",   "brand.700",  "neutral.950", "brand.400",   4.5],
  ["action.primary hover label",       "neutral.0",   "brand.800",  "neutral.950", "brand.300",   4.5],
  ["action.danger label on fill",      "neutral.0",   "red.700",    "neutral.950", "red.400",     4.5],
  ["action.primary fill vs canvas",    "brand.700",   "neutral.50", "brand.400",   "neutral.950", 3],
  ["border.interactive vs surface",    "neutral.500", "neutral.0",  "neutral.500", "neutral.900", 3],
  ["border.focus vs surface",          "brand.600",   "neutral.0",  "brand.400",   "neutral.900", 3],
  ["border.focus vs canvas",           "brand.600",   "neutral.50", "brand.400",   "neutral.950", 3],
  ["feedback.success.text on surface", "green.700",   "neutral.0",  "green.300",   "neutral.900", 4.5],
  ["feedback.warning.text on surface", "amber.700",   "neutral.0",  "amber.300",   "neutral.900", 4.5],
  ["feedback.error.text on surface",   "red.700",     "neutral.0",  "red.300",     "neutral.900", 4.5],
  ["feedback.info.text on surface",    "cyan.700",    "neutral.0",  "cyan.300",    "neutral.900", 4.5],
  ["feedback.success.icon vs surface", "green.600",   "neutral.0",  "green.400",   "neutral.900", 3],
  ["feedback.warning.icon vs surface", "amber.500",   "neutral.0",  "amber.400",   "neutral.900", 3],
  ["feedback.error.icon vs surface",   "red.600",     "neutral.0",  "red.400",     "neutral.900", 3],
  ["feedback.info.icon vs surface",    "cyan.600",    "neutral.0",  "cyan.400",    "neutral.900", 3],
];

// Documented as intentionally exempt or intentionally rejected.
const NOTES = [
  ["text.disabled on surface (SC 1.4.3 exempt)", "neutral.500", "neutral.0"],
  ["REJECTED: white on brand.600 for primary action", "neutral.0", "brand.600"],
  ["REJECTED: white on brand.500 for dark primary action", "neutral.0", "brand.500"],
];

// --- Report --------------------------------------------------------------
console.log("Primitive ramps\n");
for (const [name, ramp] of Object.entries(palette)) {
  const steps = Object.keys(ramp).sort((a, b) => a - b);
  console.log(`  ${name.padEnd(8)} ${steps.map((s) => `${s}:${ramp[s]}`).join(" ")}`);
}

console.log("\nSemantic pair contrast\n");
console.log(`  ${"pair".padEnd(36)} ${"min".padStart(4)} ${"light".padStart(9)} ${"dark".padStart(9)}`);

let failures = 0;
for (const [label, lf, lb, df, db, min] of PAIRS) {
  const light = contrast(token(lf), token(lb));
  const dark = contrast(token(df), token(db));
  const ok = light >= min && dark >= min;
  if (!ok) failures++;
  const fmt = (r) => `${r.toFixed(2)}:1`.padStart(9);
  console.log(`  ${ok ? "PASS" : "FAIL"} ${label.padEnd(31)} ${String(min).padStart(4)} ${fmt(light)} ${fmt(dark)}`);
}

console.log("\nNotes (not gated)\n");
for (const [label, fg, bg] of NOTES) {
  console.log(`  ${contrast(token(fg), token(bg)).toFixed(2)}:1  ${label}`);
}

console.log(`\n${PAIRS.length} gated pairs checked, ${failures} failing.`);
process.exit(failures === 0 ? 0 : 1);
