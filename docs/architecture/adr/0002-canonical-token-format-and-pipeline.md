# ADR-0002: Canonical token format and pipeline

- **Status:** Accepted (amended in Phase 1)
- **Date:** 2026-08-25
- **Deciders:** Design System Core Team + Design

## Context

Tokens are the foundation of the system. The canonical format must be
technology-neutral — SCSS, Tailwind, Angular, React and Vue are explicitly
disqualified as sources of truth — and must generate multiple outputs without
the source having to change when a new output is added.

## Decision

- **Canonical source:** JSON aligned with the **W3C Design Tokens Community
  Group (DTCG)** draft format, in `packages/tokens/src/`, split by family
  (`color`, `dimension`, `typography`, `motion`, `elevation`, `border`) and by
  level (`primitive/`, `semantic/`, `component/`).
- **Transformer:** **Style Dictionary v5** (native DTCG support, custom
  formats/transforms, mature). *Amended in Phase 1: this ADR named v4, current
  when the proposal was written. v5 is now the current major and has the same
  DTCG properties the decision rested on.*
- **Outputs:** CSS custom properties, theme CSS, SCSS, TypeScript, JavaScript,
  flat JSON.
- **Validation runs before emit** — schema, references, naming grammar,
  duplicates, level-skipping, theme completeness, and colour contrast.

```json
{
  "color": {
    "text": {
      "primary": {
        "$type": "color",
        "$value": "{color.neutral.900}",
        "$description": "Default body text on any surface."
      }
    }
  }
}
```

## Consequences

**Positive**

- Adding an output (Tailwind preset, Figma, iOS, Android) means writing a
  formatter — the source never changes. This is the extensibility test the brief
  asks for, and it passes by construction.
- DTCG alignment keeps design-tool interoperability open without committing to a
  tool now.
- Validation makes contrast and theme completeness **build failures** rather
  than review findings.
- JSON is diff-friendly and reviewable by designers and engineers alike.

**Negative**

- DTCG is still a draft; details (particularly typography and shadow composite
  types) may change. Mitigated by keeping our own JSON schema check as the
  authority and treating DTCG alignment as a direction, not a dependency.
- JSON is verbose to hand-author. Mitigated by a future `ds create token` CLI
  command (Phase 6) — deliberately not built before the structure is proven.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| **SCSS variables as source** | Not technology-neutral; cannot be consumed without a Sass build; no runtime theming; explicitly disqualified by the brief |
| **TypeScript object as source** | Attractive for type safety, but makes JS the source of truth and forces every consumer through a JS build; designers cannot review it; the TS output gives us the type safety anyway |
| **Tailwind config as source** | Couples the system to one utility framework; the existing app's use of Tailwind is a consumer detail, not an architectural commitment |
| **YAML** | Friendlier to author, but worse tooling support and no DTCG alignment |
| **Terrazzo / Cobalt** | Cleaner DTCG-native tooling, but smaller ecosystem and fewer battle-tested custom formats. Revisit if Style Dictionary's DTCG support lags the spec |
| **Hand-written CSS custom properties, no pipeline** | Simplest possible start, but no validation, no other outputs, and no single source once a second format is needed |

## Revisit when

- DTCG reaches Candidate Recommendation → re-audit our schema against it.
- Style Dictionary falls behind the DTCG spec → evaluate Terrazzo.
- A native mobile consumer appears → add formatters, not sources.
