import { describe, it, expect, beforeAll } from "vitest";
import postcss from "postcss";
import { loadSource, loadTokenNames, allowanceFor, walkDeclarations } from "../lib/source.mjs";
import { validateAll } from "../lib/validate.mjs";
import { validateLayers, EXPECTED_LAYER_ORDER } from "../lib/validators/layers.mjs";
import { validateTokenUsage } from "../lib/validators/token-usage.mjs";
import { validateHardcoded } from "../lib/validators/hardcoded.mjs";
import { buildArtefacts } from "../scripts/build.mjs";

/** Parse a CSS string into the shape the validators expect. */
const fixture = (css, name = "fixture.css") => [
  { name, path: name, css, root: postcss.parse(css, { from: name }) },
];

const errorsOf = (r) => r.errors.join("\n");
const LAYERS = `@layer ${EXPECTED_LAYER_ORDER.join(", ")};`;

describe("the committed CSS source", () => {
  it("passes every gate", async () => {
    const result = await validateAll();
    expect(result.gates.flatMap((g) => g.errors)).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("references only tokens @ds/tokens publishes", async () => {
    const { used, tokenNames } = await validateAll();
    expect(used.size).toBeGreaterThan(50);
    expect([...used].filter((n) => !tokenNames.has(n))).toEqual([]);
  });

  it("documents every exception to the no-hardcoded-values rule", async () => {
    const { allowances } = await validateAll();
    // The rule permits exceptions; it does not permit undocumented ones.
    for (const a of allowances) expect(a.reason.length).toBeGreaterThan(10);
  });
});

describe("cascade layers", () => {
  it("rejects a rule outside any layer", () => {
    const css = `${LAYERS}\n.stray { color: var(--ds-color-text-primary); }`;
    expect(errorsOf(validateLayers(fixture(css, "layers.css")))).toMatch(/not inside a @layer/);
  });

  it("rejects a changed layer order", () => {
    const css = `@layer ds.base, ds.reset, ds.theme, ds.components, ds.utilities;`;
    expect(errorsOf(validateLayers(fixture(css, "layers.css")))).toMatch(/Layer order is/);
  });

  it("rejects a missing layer declaration", () => {
    const css = `@layer ds.base { p { color: var(--ds-color-text-primary); } }`;
    expect(errorsOf(validateLayers(fixture(css, "layers.css")))).toMatch(/No `@layer` order declaration/);
  });

  it("rejects Phase 1 rules landing in ds.components", () => {
    const css = `${LAYERS}\n@layer ds.components { .ds-button { color: var(--ds-color-text-primary); } }`;
    expect(errorsOf(validateLayers(fixture(css, "layers.css")))).toMatch(/Components belong to Phase 2/);
  });
});

describe("token usage", () => {
  let tokenNames;
  beforeAll(async () => {
    tokenNames = await loadTokenNames();
  });

  it("catches a token that does not exist", () => {
    const css = `@layer ds.base { p { color: var(--ds-color-text-primry); } }`;
    const errors = errorsOf(validateTokenUsage(fixture(css), { tokenNames }));
    expect(errors).toMatch(/--ds-color-text-primry/);
    expect(errors).toMatch(/silently inherits/);
  });

  it("rejects a primitive colour, which would bypass theming", () => {
    const css = `@layer ds.base { p { color: var(--ds-color-brand-700); } }`;
    expect(errorsOf(validateTokenUsage(fixture(css), { tokenNames }))).toMatch(/primitive colour/);
  });

  it("allows non-colour primitives, which are theme-invariant", () => {
    const css = `@layer ds.base { p { border-radius: var(--ds-radius-md); padding: var(--ds-space-4); } }`;
    expect(validateTokenUsage(fixture(css), { tokenNames }).errors).toEqual([]);
  });

  it("allows a primitive colour with a documented reason", () => {
    const css = `@layer ds.base { p { color: var(--ds-color-brand-700); /* ds-allow: deliberate */ } }`;
    expect(validateTokenUsage(fixture(css), { tokenNames }).errors).toEqual([]);
  });
});

describe("no hardcoded values", () => {
  const check = (decl) => errorsOf(validateHardcoded(fixture(`@layer ds.base { p { ${decl} } }`)));

  it("catches a hex colour", () => expect(check("color: #35383e;")).toMatch(/literal colour/));
  it("catches a named colour", () => expect(check("color: rebeccapurple; color: red;")).toMatch(/literal colour/));
  it("catches an rgb() literal", () => expect(check("color: rgb(0 0 0);")).toMatch(/literal colour/));
  it("catches a px length", () => expect(check("padding: 16px;")).toMatch(/hardcoded length/));
  it("catches a rem length", () => expect(check("font-size: 1rem;")).toMatch(/hardcoded length/));
  it("catches a duration", () => expect(check("transition: color 200ms;")).toMatch(/hardcoded duration/));
  it("catches !important", () => expect(check("color: var(--ds-color-text-primary) !important;")).toMatch(/!important/));

  it("allows zero, percentages and layout-relative units", () => {
    expect(check("margin: 0; inline-size: 100%; min-block-size: 100vb; block-size: 6lh;")).toBe("");
  });

  it("allows unitless numbers", () => {
    expect(check("line-height: 1.5; opacity: 1; tab-size: 4; z-index: 10;")).toBe("");
  });

  it("is not fooled by a token name that contains digits", () => {
    expect(check("padding: var(--ds-space-4); font-size: var(--ds-font-size-300);")).toBe("");
  });

  it("still inspects a fallback inside var()", () => {
    expect(check("color: var(--ds-color-text-primary, #ff0000);")).toMatch(/literal colour/);
  });

  it("accepts a value excused by a same-line reason", () => {
    expect(check("padding: 16px; /* ds-allow: a good reason, written down */")).toBe("");
  });

  it("records the reason rather than discarding it", () => {
    const result = validateHardcoded(
      fixture(`@layer ds.base { p { padding: 16px; /* ds-allow: a good reason, written down */ } }`),
    );
    expect(result.allowances).toHaveLength(1);
    expect(result.allowances[0].reason).toBe("a good reason, written down");
  });

  it("does not accept a bare ds-allow with no reason", () => {
    expect(check("padding: 16px; /* ds-allow */")).toMatch(/hardcoded length/);
  });
});

describe("outputs", () => {
  let files;
  beforeAll(async () => {
    ({ files } = await buildArtefacts());
  });

  it("emits four stylesheets", () => {
    expect(Object.keys(files).sort()).toEqual(["ds.css", "ds.full.css", "ds.full.min.css", "ds.min.css"]);
  });

  it("declares the layer order first, in every build", () => {
    for (const [name, css] of Object.entries(files)) {
      const declaration = css.indexOf(`@layer ${EXPECTED_LAYER_ORDER.join(", ")};`);
      const firstBlock = css.search(/@layer ds\.(reset|base)\s*\{/);
      expect(declaration, `${name} lost its layer declaration`).toBeGreaterThanOrEqual(0);
      expect(declaration, `${name} declares layers after using them`).toBeLessThan(firstBlock);
    }
  });

  it("keeps the layer declaration through minification", () => {
    expect(files["ds.min.css"]).toContain("@layer ds.reset, ds.base, ds.theme, ds.components, ds.utilities;");
  });

  it("inlines tokens only in the full build", () => {
    expect(files["ds.full.css"]).toContain("--ds-color-brand-700:");
    expect(files["ds.css"]).not.toContain("--ds-color-brand-700:");
    // ds.css still *references* tokens; it just does not define them.
    expect(files["ds.css"]).toContain("var(--ds-color-text-primary)");
  });

  it("carries both themes in the full build", () => {
    expect(files["ds.full.css"]).toContain('[data-ds-theme="dark"]');
    expect(files["ds.full.css"]).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it("ships no !important beyond the documented exception", () => {
    // Count declarations, not mentions — the prose explaining why we avoid
    // !important should not itself trip the check.
    const important = [];
    postcss.parse(files["ds.css"], { from: "ds.css" }).walkDecls((decl) => {
      if (decl.important) important.push(decl.prop);
    });
    expect(important).toEqual(["display"]); // [hidden], documented in reset.css
  });

  it("minifies to a meaningfully smaller file", () => {
    expect(files["ds.min.css"].length).toBeLessThan(files["ds.css"].length * 0.7);
  });
});

describe("allowanceFor", () => {
  it("matches a comment on the line above", () => {
    const root = postcss.parse("a {\n/* ds-allow: reason enough here */\ncolor: red;\n}");
    let found = null;
    walkDeclarations(root, (decl) => { found = allowanceFor(decl); });
    expect(found).toBe("reason enough here");
  });

  it("does not match a comment two lines away", () => {
    const root = postcss.parse("a {\n/* ds-allow: too far away entirely */\n\ncolor: red;\n}");
    let found = "unset";
    walkDeclarations(root, (decl) => { found = allowanceFor(decl); });
    expect(found).toBeNull();
  });
});
