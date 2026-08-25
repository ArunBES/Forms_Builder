import { describe, it, expect, beforeAll } from "vitest";
import { loadSource, resolveValue } from "../lib/load.mjs";
import { validateAll } from "../lib/validate.mjs";
import { buildAllThemes, partition, cssVar } from "../lib/dictionary.mjs";
import { buildArtefacts } from "../scripts/build.mjs";

describe("the committed token source", () => {
  it("passes every validation gate", () => {
    const result = validateAll(loadSource());
    const failures = result.gates.filter((g) => g.errors.length);
    expect(failures.flatMap((g) => g.errors)).toEqual([]);
    expect(result.ok).toBe(true);
  });
});

describe("resolution", () => {
  let source;
  let model;

  beforeAll(async () => {
    source = loadSource();
    model = await buildAllThemes(source.themeNames);
  });

  /**
   * Style Dictionary resolves the outputs; the validators resolve the source
   * independently. Two implementations is a risk, so it is turned into a
   * cross-check: if they ever disagree, one of them has a bug.
   */
  it("agrees between Style Dictionary and the validator's own resolver", () => {
    const mismatches = [];
    for (const theme of source.themeNames) {
      for (const [path, token] of model.themes.get(theme)) {
        // Composite typography is expanded by Style Dictionary into parts that
        // have no single counterpart in the source; compared via their parts.
        const src = source.themes.get(theme)?.get(path) ?? source.tokens.get(path);
        if (!src) continue;
        const expected = resolveValue(src.value, source, theme);
        if (typeof expected !== "string" && typeof expected !== "number") continue;
        if (String(expected) !== String(token.value)) {
          mismatches.push(`${theme}/${path}: sd=${token.value} resolver=${expected}`);
        }
      }
    }
    expect(mismatches).toEqual([]);
  });

  it("resolves the same semantic path differently per theme", () => {
    const path = "color.action.primary.background.default";
    const light = model.themes.get("light").get(path).value;
    const dark = model.themes.get("dark").get(path).value;
    expect(light).not.toBe(dark);
    expect(light).toBe("#3d5abc");
    expect(dark).toBe("#8baaff");
  });

  it("keeps primitives identical across themes", () => {
    for (const path of ["color.brand.700", "space.4", "duration.normal"]) {
      const values = source.themeNames.map((t) => model.themes.get(t).get(path).value);
      expect(new Set(values).size).toBe(1);
    }
  });

  it("separates themed tokens from theme-invariant ones", () => {
    const { invariant, themed } = partition(model);
    expect(themed).toContain("color.text.primary");
    expect(themed).not.toContain("space.4");
    expect(invariant).toContain("space.inset.md");
    expect(invariant).not.toContain("color.text.primary");
    // Every themed token is a colour: nothing else is theme-dependent yet.
    expect(themed.every((p) => p.startsWith("color."))).toBe(true);
  });
});

describe("cssVar", () => {
  it("flattens a token path to a prefixed custom property", () => {
    expect(cssVar("color.text.primary")).toBe("--ds-color-text-primary");
    expect(cssVar("space.4")).toBe("--ds-space-4");
  });

  it("kebab-cases composite parts", () => {
    expect(cssVar("typography.label.fontSize")).toBe("--ds-typography-label-font-size");
  });
});

describe("outputs", () => {
  let files;
  beforeAll(async () => {
    ({ files } = await buildArtefacts());
  });

  it("emits every documented artefact", () => {
    expect(Object.keys(files).sort()).toEqual(
      [
        "_tokens.scss",
        "themes/dark.css",
        "themes/light.css",
        "themes/system-preference.css",
        "tokens.css",
        "tokens.d.ts",
        "tokens.js",
        "tokens.json",
        "tokens.ts",
      ].sort(),
    );
  });

  it("preserves the reference chain in CSS rather than flattening it", () => {
    // This is what makes a consumer's primitive override cascade, and what
    // lets the reduced-motion block zero four durations instead of forty.
    expect(files["tokens.css"]).toMatch(
      /--ds-color-text-primary: var\(--ds-color-neutral-900\);/,
    );
    expect(files["tokens.css"]).not.toMatch(/--ds-color-text-primary: #35383e;/);
  });

  it("puts light on :root so an unconfigured page is still correct", () => {
    expect(files["tokens.css"]).toMatch(/:root,\n\[data-ds-theme="light"\] \{/);
  });

  it("orders dark after light so equal specificity resolves to the explicit theme", () => {
    const css = files["tokens.css"];
    expect(css.indexOf('[data-ds-theme="light"]')).toBeLessThan(
      css.indexOf('[data-ds-theme="dark"]'),
    );
  });

  it("sets color-scheme per theme so native controls follow", () => {
    expect(files["themes/light.css"]).toMatch(/color-scheme: light;/);
    expect(files["themes/dark.css"]).toMatch(/color-scheme: dark;/);
  });

  it("handles reduced motion at the token layer", () => {
    const css = files["tokens.css"];
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(css).toMatch(/--ds-duration-normal: 0ms;/);
    // instant is already 0ms; restating it would be noise.
    expect(css).not.toMatch(/--ds-duration-instant: 0ms;\n\s*\}/);
  });

  it("guards system preference so an explicit choice wins in both directions", () => {
    expect(files["themes/system-preference.css"]).toMatch(
      /:root:not\(\[data-ds-theme="light"\]\)/,
    );
  });

  it("keeps theme stylesheets free of anything but semantic reassignments", () => {
    for (const name of ["light", "dark"]) {
      const css = files[`themes/${name}.css`];
      expect(css).not.toMatch(/--ds-space-/);
      expect(css).not.toMatch(/--ds-color-brand-\d+:/);
      expect(css).toMatch(/--ds-color-text-primary:/);
    }
  });

  it("emits no unresolved references", () => {
    // A DTCG reference is always a dotted token path — `{color.brand.700}`.
    // Requiring the dot avoids matching JS template literals like ${fallback}.
    const unresolved = /\{[a-z][a-z0-9-]*(\.[a-z0-9-]+)+\}/;
    for (const [name, contents] of Object.entries(files)) {
      expect(contents, `${name} contains an unresolved {reference}`).not.toMatch(unresolved);
    }
  });

  it("emits literal union types so a token prop can be compile-checked", () => {
    expect(files["tokens.d.ts"]).toMatch(/export type SpaceToken =/);
    expect(files["tokens.d.ts"]).toMatch(/\| "space\.4"/);
    expect(files["tokens.d.ts"]).toMatch(/export type ThemeName = "light" \| "dark"/);
  });

  it("gives Sass consumers custom properties, not baked-in literals", () => {
    expect(files["_tokens.scss"]).toMatch(
      /\$ds-color-text-primary: var\(--ds-color-text-primary\);/,
    );
  });
});
