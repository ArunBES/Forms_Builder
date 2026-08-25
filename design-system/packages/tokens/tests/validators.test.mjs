import { describe, it, expect, afterEach } from "vitest";
import { fixture, VALID } from "./helpers.mjs";
import { validateSchema } from "../lib/validators/schema.mjs";
import { validateReferences } from "../lib/validators/references.mjs";
import { validateNaming } from "../lib/validators/naming.mjs";
import { validateDuplicates } from "../lib/validators/duplicates.mjs";
import { validateLayering } from "../lib/validators/layering.mjs";
import { validateThemeCompleteness } from "../lib/validators/theme-completeness.mjs";
import { validateCssNames } from "../lib/validators/css-names.mjs";
import { validateThemeManifest } from "../lib/validators/theme-manifest.mjs";
import { validateContrast } from "../lib/validators/contrast.mjs";

let active;
const load = (files) => {
  active = fixture(files);
  return active.model;
};
afterEach(() => active?.cleanup());

const errorsOf = (result) => result.errors.join("\n");

describe("a clean source tree", () => {
  it("passes every gate", () => {
    const model = load(VALID());
    for (const run of [
      validateSchema,
      validateReferences,
      validateNaming,
      validateDuplicates,
      validateLayering,
      validateThemeCompleteness,
      validateCssNames,
    ]) {
      expect(run(model).errors).toEqual([]);
    }
    expect(validateThemeManifest(model, { srcDir: active.dir }).errors).toEqual([]);
  });
});

describe("schema", () => {
  it("rejects a token that is also a group", () => {
    // The exact ambiguity that `color.action.primary.background` with both a
    // $value and a `.hover` child would have created.
    const files = VALID();
    files["theme/light.json"].color.action = {
      primary: { background: { $value: "{color.neutral.900}", hover: { $value: "{color.neutral.0}" } } },
    };
    files["theme/dark.json"].color.action = {
      primary: { background: { $value: "{color.neutral.0}", hover: { $value: "{color.neutral.900}" } } },
    };
    expect(errorsOf(validateSchema(load(files)))).toMatch(/must not also contain child tokens/);
  });

  it("rejects a group that acquires a $value", () => {
    // Reported as the token-with-children error, which names the fix.
    const files = VALID();
    files["primitive/dimension.json"].space.$value = "nope";
    expect(errorsOf(validateSchema(load(files)))).toMatch(/must not also contain child tokens/);
  });

  it("rejects a token with no resolvable $type", () => {
    const files = VALID();
    files["primitive/misc.json"] = { thing: { untyped: { $value: "12px" } } };
    expect(errorsOf(validateSchema(load(files)))).toMatch(/no \$type/);
  });

  it("rejects a malformed value for its declared type", () => {
    const files = VALID();
    files["primitive/color.json"].color.neutral[900].$value = "not-a-colour";
    expect(errorsOf(validateSchema(load(files)))).toMatch(/invalid color value/);
  });

  it("rejects an unknown DTCG key", () => {
    const files = VALID();
    files["primitive/dimension.json"].space[4].$unit = "px";
    expect(errorsOf(validateSchema(load(files)))).toMatch(/unknown DTCG key/);
  });
});

describe("references", () => {
  it("rejects an unresolved reference", () => {
    const files = VALID();
    files["theme/light.json"].color.text.primary.$value = "{color.neutral.750}";
    expect(errorsOf(validateReferences(load(files)))).toMatch(/unresolved reference \{color\.neutral\.750\}/);
  });

  it("rejects a reference cycle", () => {
    const files = VALID();
    files["semantic/space.json"].space.inset.md.$value = "{space.inset.lg}";
    files["semantic/space.json"].space.inset.lg = { $value: "{space.inset.md}" };
    expect(errorsOf(validateReferences(load(files)))).toMatch(/cycle/);
  });

  it("catches a reference that resolves in one theme but not another", () => {
    const files = VALID();
    files["semantic/alias.json"] = {
      color: { $type: "color", accent: { $value: "{color.text.primary}" } },
    };
    delete files["theme/dark.json"].color.text;
    const errors = errorsOf(validateReferences(load(files)));
    expect(errors).toMatch(/unresolved reference/);
    expect(errors).toMatch(/dark/);
  });
});

describe("naming", () => {
  it("rejects camelCase segments", () => {
    const files = VALID();
    files["primitive/dimension.json"].borderWidth = { $type: "dimension", thin: { $value: "1px" } };
    expect(errorsOf(validateNaming(load(files)))).toMatch(/must be lowercase alphanumeric/);
  });

  it("rejects a state that is not the last segment", () => {
    const files = VALID();
    files["theme/light.json"].color.action = { hover: { background: { $value: "{color.neutral.900}" } } };
    files["theme/dark.json"].color.action = { hover: { background: { $value: "{color.neutral.0}" } } };
    expect(errorsOf(validateNaming(load(files)))).toMatch(/must be the last segment/);
  });

  it("rejects appearance words in semantic and theme tokens", () => {
    const files = VALID();
    files["theme/light.json"].color.text.grey = { $value: "{color.neutral.900}" };
    files["theme/dark.json"].color.text.grey = { $value: "{color.neutral.0}" };
    expect(errorsOf(validateNaming(load(files)))).toMatch(/names an appearance/);
  });

  it("allows appearance words in primitives, whose job is to name a value", () => {
    const files = VALID();
    files["primitive/color.json"].color.red = { $type: "color", 500: { $value: "#ee5a50" } };
    expect(validateNaming(load(files)).errors).toEqual([]);
  });

  it("rejects abbreviations", () => {
    const files = VALID();
    files["theme/light.json"].color.bg = { $value: "{color.neutral.0}" };
    files["theme/dark.json"].color.bg = { $value: "{color.neutral.900}" };
    expect(errorsOf(validateNaming(load(files)))).toMatch(/do not abbreviate/);
  });
});

describe("duplicates", () => {
  it("rejects two primitives in one family holding the same value", () => {
    const files = VALID();
    files["primitive/color.json"].color.neutral[950] = { $value: "#35383e" };
    expect(errorsOf(validateDuplicates(load(files)))).toMatch(/Duplicate primitive value/);
  });

  it("allows the same value in different families", () => {
    const files = VALID();
    files["primitive/color.json"].color.brand = { $type: "color", 900: { $value: "#35383e" } };
    expect(validateDuplicates(load(files)).errors).toEqual([]);
  });
});

describe("layering", () => {
  it("rejects a primitive that holds a reference", () => {
    const files = VALID();
    files["primitive/dimension.json"].space[4].$value = "{space.0}";
    expect(errorsOf(validateLayering(load(files)))).toMatch(/must hold a raw value/);
  });

  it("rejects a semantic token that holds a literal", () => {
    const files = VALID();
    files["semantic/space.json"].space.inset.md.$value = "16px";
    expect(errorsOf(validateLayering(load(files)))).toMatch(/never hold a raw value/);
  });

  it("rejects a component token that skips the semantic layer", () => {
    const files = VALID();
    files["component/button.json"] = {
      button: { $type: "color", background: { $value: "{color.neutral.900}" } },
    };
    expect(errorsOf(validateLayering(load(files)))).toMatch(/skipping the semantic layer/);
  });

  it("allows a component token that references a semantic token", () => {
    const files = VALID();
    files["component/button.json"] = {
      button: { $type: "color", background: { $value: "{color.text.primary}" } },
    };
    expect(validateLayering(load(files)).errors).toEqual([]);
  });
});

describe("theme completeness", () => {
  it("rejects a theme missing a token another theme defines", () => {
    const files = VALID();
    delete files["theme/dark.json"].color.background;
    expect(errorsOf(validateThemeCompleteness(load(files)))).toMatch(/is missing color\.background\.surface/);
  });

  it("rejects a theme that redefines a primitive", () => {
    const files = VALID();
    files["theme/dark.json"].color.neutral = { 900: { $value: "{color.neutral.0}" } };
    files["theme/light.json"].color.neutral = { 900: { $value: "{color.neutral.0}" } };
    expect(errorsOf(validateThemeCompleteness(load(files)))).toMatch(/redefines the primitive/);
  });
});

describe("css names", () => {
  it("rejects two paths that flatten to one custom property", () => {
    const files = VALID();
    files["primitive/dimension.json"]["space-inset"] = { $type: "dimension", md: { $value: "16px" } };
    expect(errorsOf(validateCssNames(load(files)))).toMatch(/both flatten to --ds-space-inset-md/);
  });
});

describe("theme manifest", () => {
  it("rejects a default that has no theme file", () => {
    const files = VALID();
    files["themes.json"] = { default: "sepia", order: ["light", "dark"] };
    const model = load(files);
    expect(errorsOf(validateThemeManifest(model, { srcDir: active.dir }))).toMatch(/has no src\/theme/);
  });

  it("rejects a theme file that is not registered", () => {
    const files = VALID();
    files["theme/sepia.json"] = {
      color: { $type: "color", text: { primary: { $value: "{color.neutral.900}" } }, background: { surface: { $value: "{color.neutral.0}" } } },
    };
    const model = load(files);
    expect(errorsOf(validateThemeManifest(model, { srcDir: active.dir }))).toMatch(/is not listed in "order"/);
  });
});

describe("contrast", () => {
  const pairs = {
    targets: { text: { ratio: 4.5, criterion: "SC 1.4.3" } },
    pairs: [{ foreground: "color.text.primary", background: "color.background.surface", target: "text" }],
  };

  it("passes a compliant pair in every theme", () => {
    const result = validateContrast(load(VALID()), { pairs });
    expect(result.errors).toEqual([]);
    expect(result.results.map((r) => r.theme).sort()).toEqual(["dark", "light"]);
  });

  it("fails when a theme drops below its target", () => {
    const files = VALID();
    // Light-grey text on white: plausible-looking, and unreadable.
    files["primitive/color.json"].color.neutral[900].$value = "#aaaaaa";
    const errors = errorsOf(validateContrast(load(files), { pairs }));
    expect(errors).toMatch(/needs 4\.5:1/);
    expect(errors).toMatch(/light/);
  });

  it("checks a new theme automatically, without being told about it", () => {
    const files = VALID();
    files["theme/sepia.json"] = {
      color: {
        $type: "color",
        text: { primary: { $value: "{color.neutral.0}" } },
        background: { surface: { $value: "{color.neutral.0}" } },
      },
    };
    files["themes.json"] = { default: "light", order: ["light", "dark", "sepia"] };
    const errors = errorsOf(validateContrast(load(files), { pairs }));
    expect(errors).toMatch(/sepia/);
  });

  it("refuses to measure a translucent token rather than reporting it as opaque", () => {
    const files = VALID();
    files["primitive/color.json"].color.neutral[900].$value = "#35383e80";
    expect(errorsOf(validateContrast(load(files), { pairs }))).toMatch(/translucent/);
  });
});
