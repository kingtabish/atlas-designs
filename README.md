# Atlas Design

A general, industry-agnostic design system: one stylesheet (`_core/atlas.css`), one script (`_core/atlas.js`) and one data file (`_core/atlas.data.js`), with every token and component spec checked by the build and proven in Chromium, Firefox and WebKit. Live at atlas-designs-iota.vercel.app [[personal-link-9z7qcurf4s4t-UT2S]].

## Machine-readable surface

- `_core/contracts/index.json` and `_core/contracts/<name>.json`: one generated contract per component spec (root, props, slots, states, accessibility, keyboard, events, tokens, AI hints and minimal markup). `_core/contracts/schema.json` is the JSON Schema 2020-12 for `atlas.component/1`.
- `_core/component-tokens.json`: tier-3 DTCG component tokens for all 116 component specs (382 tokens), each an alias to one semantic token, one token per value, wired into its own component's CSS and into the token layer of `_core/atlas.css`. The build fails if a component has none, a token is not wired, or a component repeats a value.
- `_core/contrast-high.json`: high-contrast semantic overrides for `data-contrast="high"` in light and dark (AAA text, raised UI contrast).
- `_core/agent-interaction.json`: agent interaction pattern set (`atlas.agent/1`): generating, streaming, human-in-the-loop confirmation, provenance, and empty, loading and error states.
- `_core/validate.mjs`: zero-dependency validator, CLI and exported `validateHtml`. `node _core/validate.mjs --contracts _core/contracts --css _core/atlas.css [--json] <files...>`; exits 1 on errors with structured `code`, `component`, `part`, `expected` and `got`.
- `_core/primitives.json`, `_core/semantics.json`: tiers 1 and 2 tokens in DTCG format.
- `llms.txt`, `llms-full.txt`, `_core/atlas.md` and `_core/docs/`: the AI-facing index, full docs, import pack and split docs.

## Quality gates

- `_core/a11y.mjs`: axe-core WCAG 2.0/2.1/2.2 A and AA rules across every route (specs, overview, canvas) in Chromium; fails on any serious or critical violation.
- `_core/visual.mjs`: Playwright screenshot comparison for key routes against `visual-baselines/` (outside the kit); fails when blocks differ beyond the threshold; `--update` refreshes the baselines.

## Build and proof

```sh
node _core/build.mjs            # regenerate CSS tokens, data, contracts, docs, pack and llms files; run every check
node _core/build.mjs --check    # fail if any generated part is stale or any check fails
node _core/kit.mjs              # build dist/atlas-design-<version>.zip
node _core/validate.mjs --contracts _core/contracts --css _core/atlas.css _core/contracts/fixtures/good.html
node _core/validate.mjs --contracts _core/contracts --css _core/atlas.css _core/contracts/fixtures/bad.html   # exits 1
node _core/smoke.mjs --harness
node _core/smoke.mjs --browser chromium   # firefox, webkit
node _core/smoke.mjs --widths
node _core/a11y.mjs                       # axe-core across every route
node _core/visual.mjs                     # compare key routes with visual-baselines/ (--update rewrites them)
node _core/canvas-proof.mjs               # prompt composer, token sourcing, export validation; chromium, firefox and webkit
```

The build generates all 116 component contracts from `_core/atlas.data.js`, runs the drift check against the specs, validates every spec example and template against the contracts, proves the validator with positive and negative fixtures, checks all 382 component tokens across 116 components resolve, are wired into their own component CSS and keep one token per value, checks contrast in light, dark and high-contrast light/dark, and fails on invented classes, attributes, variants, stale files or token drift.

## Modes

Set on `<html>` (or any container subtree): `data-theme` (`light`, `dark`, `auto`), `data-contrast` (`high`; `standard` pins standard against the OS `prefers-contrast: more` setting, which otherwise enables high automatically), `data-density` (`compact`, `comfortable`, `spacious`) and `data-brand`. Motion follows the OS `prefers-reduced-motion`.

## Telemetry

Atlas makes no network calls at runtime and ships no analytics or telemetry. Any adoption telemetry is opt-in and off by default, aggregate only, with no personal data and no per-user identifiers.


## Canvas

The Canvas (`#canvas`) is a prompt-first page builder. A deterministic offline composer parses a plain prompt into a layout intent (page kind, fields, stat count, spacing, density, theme, high contrast, alert tone) and builds the page only from Atlas components, primitives and tokens: no model and no network call. Every canvas chrome and stage value comes from Atlas tokens (space scale for spacing, semantic tokens for radius, elevation, motion and colour). The exported single HTML file links the published assets by absolute URL (`https://atlas-designs-iota.vercel.app/_core/atlas.css`, `_custom/custom.css`, `_core/atlas.js`) and is checked by `_core/validate.mjs` against the contracts; the validator runs in the browser as well as Node.

## CI

`.github/workflows/ci.yml` runs `build --check`, `node --check`, validator positive and negative fixtures, smoke harness, smoke in Chromium, Firefox and WebKit, seven-width smoke, the axe-core accessibility gate, the visual snapshot comparison and the three-engine canvas proof.
