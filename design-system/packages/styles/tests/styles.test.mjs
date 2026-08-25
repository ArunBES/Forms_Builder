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
    // `--ds-_name` is the reserved internal prefix: a knob a primitive sets
    // and reads itself, deliberately not a token. Everything else must be one.
    const public_ = [...used].filter((n) => !n.startsWith("--ds-_"));
    expect(public_.filter((n) => !tokenNames.has(n))).toEqual([]);
  });

  it("keeps internal custom properties out of the token namespace", async () => {
    const { used, tokenNames } = await validateAll();
    const internal = [...used].filter((n) => n.startsWith("--ds-_"));
    expect(internal.length).toBeGreaterThan(0);
    // An internal name must never collide with a published token.
    expect(internal.filter((n) => tokenNames.has(n))).toEqual([]);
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

  it("rejects a component selector in ds.theme", () => {
    // Themes reassign tokens. A component selector there would break
    // "themes override semantic tokens, never component styles" (ADR-0003).
    const css = `${LAYERS}\n@layer ds.theme { .ds-button { color: var(--ds-color-text-primary); } }`;
    expect(errorsOf(validateLayers(fixture(css, "layers.css")))).toMatch(/would break/);
  });

  it("allows rules in ds.components and ds.utilities", () => {
    const css = `${LAYERS}\n@layer ds.components { .ds-stack { display: flex; } }\n@layer ds.utilities { .ds-visually-hidden { position: absolute; } }`;
    expect(validateLayers(fixture(css, "layers.css")).errors).toEqual([]);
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

describe("layout primitives", () => {
  let css;
  beforeAll(async () => {
    ({ files: css } = await buildArtefacts());
    css = css["ds.css"];
  });

  it("ships every documented primitive", () => {
    for (const name of [
      "ds-box", "ds-stack", "ds-inline", "ds-grid", "ds-container",
      "ds-spacer", "ds-divider", "ds-text", "ds-heading", "ds-icon",
      "ds-visually-hidden", "ds-focus-ring",
    ]) {
      expect(css, `${name} is missing`).toContain(`.${name}`);
    }
  });

  it("gives no primitive an outer margin", () => {
    // Principle 6: spacing between siblings belongs to the parent, or the
    // primitive cannot be composed.
    const offenders = [];
    postcss.parse(css, { from: "ds.css" }).walkRules((rule) => {
      if (!/^\.ds-(box|stack|inline|grid|text|heading|icon|spacer|divider)\b/.test(rule.selector)) return;
      rule.walkDecls(/^margin(-block|-inline)?(-start|-end|-top|-bottom|-left|-right)?$/, (decl) => {
        // `margin: 0` and `margin-inline: auto` (Container centring) are resets,
        // not spacing decisions.
        if (/^(0|auto|-1px)$/.test(decl.value.trim())) return;
        offenders.push(`${rule.selector} { ${decl.prop}: ${decl.value} }`);
      });
    });
    expect(offenders).toEqual([]);
  });

  it("enumerates the gap scale rather than accepting arbitrary values", () => {
    // `data-ds-gap="4"` works; `data-ds-gap="17px"` does nothing. The
    // enumeration is the enforcement of "token values only".
    for (const step of ["0", "1", "2", "4", "8", "20"]) {
      expect(css).toContain(`[data-ds-gap="${step}"]`);
    }
    expect(css).toContain('.ds-stack[data-ds-gap="md"]');
  });

  it("separates a heading's semantic level from its visual level", () => {
    // The element carries the outline; data-ds-level carries the size.
    expect(css).toContain('.ds-heading[data-ds-level="5"]');
    expect(css).toMatch(/\.ds-heading\s*\{[^}]*margin:\s*0/);
  });

  it("puts VisuallyHidden in ds.utilities so it can beat a component style", () => {
    const utilities = css.slice(css.indexOf("@layer ds.utilities"));
    expect(utilities).toContain(".ds-visually-hidden");
  });

  it("keeps VisuallyHidden in the accessibility tree", () => {
    // display:none and visibility:hidden both remove it entirely.
    const rule = css.slice(css.indexOf(".ds-visually-hidden {"), css.indexOf(".ds-visually-hidden--focusable"));
    expect(rule).toContain("clip-path");
    expect(rule).not.toMatch(/display:\s*none/);
    expect(rule).not.toMatch(/visibility:\s*hidden/);
  });

  it("makes the focusable variant fully visible on focus", () => {
    expect(css).toMatch(/\.ds-visually-hidden--focusable:focus[^{]*\{[^}]*clip-path:\s*none/);
  });

  it("sizes Grid by its container, not the viewport", () => {
    const grid = css.slice(css.indexOf(".ds-grid {"));
    expect(grid).toContain("@container");
    expect(css.slice(css.indexOf(".ds-grid {"), css.indexOf(".ds-container {"))).not.toContain("@media");
  });

  it("reads component tokens for Container and Grid dimensions", () => {
    expect(css).toContain("var(--ds-container-max-lg)");
    expect(css).toContain("var(--ds-grid-column-min)");
  });
});

describe("Tier 1 components", () => {
  let css;
  beforeAll(async () => {
    ({ files: css } = await buildArtefacts());
    css = css["ds.css"];
  });

  it("ships every Tier 1 component", () => {
    for (const name of ["ds-button", "ds-icon-button", "ds-link", "ds-badge", "ds-tag", "ds-avatar", "ds-spinner", "ds-divider"]) {
      expect(css, `${name} is missing`).toContain(`.${name}`);
    }
  });

  it("names variants by intent, never by appearance", () => {
    // `danger`, never `red` — in a high-contrast theme danger may not be red.
    const variants = [...css.matchAll(/\.ds-[a-z-]+--([a-z]+)\b/g)].map((m) => m[1]);
    const appearance = ["red", "green", "blue", "yellow", "grey", "gray", "dark", "light"];
    expect(variants.filter((v) => appearance.includes(v))).toEqual([]);
  });

  it("sizes Button and IconButton from the shared control height", () => {
    // Two tokens that must never diverge are better expressed as one.
    expect(css).toContain("var(--ds-control-height-md)");
    expect(css).not.toContain("--ds-button-height");
  });

  it("does not disable a loading button", () => {
    // A control disabled while focused drops the user to <body> mid-action.
    expect(css).toContain('.ds-button[aria-busy="true"]');
    expect(css).not.toMatch(/\.ds-button\[aria-busy="true"\][^{]*\{[^}]*pointer-events:\s*none/);
  });

  it("hides the spinner unless the button is busy, and the icon when it is", () => {
    expect(css).toMatch(/\.ds-button:not\(\[aria-busy="true"\]\) \.ds-button__spinner\s*\{\s*display:\s*none/);
    expect(css).toMatch(/\.ds-button\[aria-busy="true"\] \.ds-button__icon\s*\{\s*display:\s*none/);
  });

  it("gives the small icon button a larger hit area than its visual size", () => {
    // SC 2.5.8 prefers 44x44 for a standalone action; the control stays 32px.
    expect(css).toMatch(/\.ds-icon-button\.ds-button--sm::after/);
    expect(css).toContain("min-inline-size: 44px");
  });

  it("keeps inline links underlined", () => {
    // An underline is the only affordance that does not depend on colour (SC 1.4.1).
    const link = css.slice(css.indexOf(".ds-link {"), css.indexOf(".ds-link--standalone"));
    expect(link).toMatch(/text-decoration:\s*underline/);
  });

  it("restores the underline on a standalone link when focused", () => {
    expect(css).toMatch(/\.ds-link--standalone:focus-visible/);
  });

  it("gives status badges a border rather than a filled background", () => {
    // Keeps the verified feedback text colour and supplies the 3:1 boundary.
    const success = css.slice(css.indexOf(".ds-badge--success"));
    expect(success.slice(0, 200)).toContain("--ds-_badge-border");
  });

  it("keeps the spinner out of the reduced-motion collapse", () => {
    // A spinner that stops reads as a frozen UI. It uses its own component
    // token, which is what keeps it out of the motion-token block.
    expect(css).toContain("var(--ds-spinner-duration)");
    expect(css).not.toMatch(/animation:[^;]*var\(--ds-duration-/);
  });

  it("reads component tokens for control, avatar and spinner dimensions", () => {
    for (const token of ["--ds-control-height-md", "--ds-avatar-size-md", "--ds-spinner-duration"]) {
      expect(css, `${token} unused`).toContain(`var(${token})`);
    }
  });
});

describe("application shell", () => {
  let css;
  beforeAll(async () => {
    ({ files: css } = await buildArtefacts());
    css = css["ds.css"];
  });

  it("ships the CSS-only shell components", () => {
    for (const name of ["ds-card", "ds-alert", "ds-nav", "ds-appbar", "ds-breadcrumb"]) {
      expect(css, `${name} is missing`).toContain(`.${name}`);
    }
  });

  it("styles the current nav item from aria-current, not a class", () => {
    // The attribute is both the accessible signal and the styling hook, so a
    // nav item cannot look current while being invisible to a screen reader.
    expect(css).toContain('.ds-nav__link[aria-current="page"]');
    expect(css).not.toMatch(/\.ds-nav__link(\.is-active|--active|\.active)/);
  });

  it("marks the current nav item with more than colour", () => {
    const rule = css.slice(
      css.indexOf('.ds-nav__link[aria-current="page"] {'),
      css.indexOf(".ds-nav--vertical .ds-nav__link"),
    );
    expect(rule).toMatch(/font-weight/);
  });

  it("hides the breadcrumb separator from assistive technology", () => {
    // Generated content, so a screen reader reads "Forms, Welcome Letter"
    // rather than "Forms slash Welcome Letter".
    expect(css).toMatch(/\.ds-breadcrumb__item:not\(:first-child\)::before/);
  });

  it("stretches a real link across a linked card", () => {
    // Not a div with a click handler: that is unfocusable and unannounced.
    expect(css).toMatch(/\.ds-card--linked a::after/);
    expect(css).toMatch(/\.ds-card--linked:has\(a:focus-visible\)/);
  });

  it("keeps card actions above the stretched link overlay", () => {
    expect(css).toMatch(/\.ds-card__actions\s*\{[^}]*z-index/);
  });

  it("gives a card no hover state unless it is linked", () => {
    expect(css).not.toMatch(/\.ds-card:hover/);
    expect(css).toMatch(/\.ds-card--linked:hover/);
  });

  it("drives every alert variant from feedback surface tokens", () => {
    for (const kind of ["success", "warning", "error", "info"]) {
      expect(css).toContain(`var(--ds-color-feedback-${kind}-surface)`);
      expect(css).toContain(`var(--ds-color-feedback-${kind}-icon)`);
    }
  });

  it("gives the alert an icon slot, so colour is never the only signal", () => {
    expect(css).toContain(".ds-alert__icon");
    expect(css).toMatch(/\.ds-alert\s*\{[^}]*grid-template-columns:\s*auto 1fr auto/);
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
