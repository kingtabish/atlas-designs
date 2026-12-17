<!-- Source file, not generated: node _core/build.mjs never overwrites this file. -->
# Atlas Design 1.44.1: Three-dimension evaluation

A three-dimension evaluation of Atlas Design run on the owner's MacBook on 17 December 2026 against 1.44.0, then re-checked after the 1.44.1 fixes. Evidence came from Node audit scripts over `_core/primitives.json`, `_core/semantics.json`, `_core/atlas.data.js`, `_core/atlas.css` and `_core/atlas.js`, Playwright runs in Chromium, Firefox and WebKit, the built-in build, smoke and canvas proofs, and the local Ollama server running `qwen2.5-coder:3b`.

## Scorecard

| Dimension | Score | Verdict | Basis |
|---|---|---|---|
| Design-system maturity | 8.0 / 10 | Production-ready | 345 of 345 tokens defined in CSS, none unresolved; 122 specifications (116 components, 2 foundations, 4 templates) with sections, accessibility notes and 510 examples; 0 variant, state or anatomy mismatches; 0 contrast violations in 2,337 rendered pairs, lowest 4.85:1. Deductions: 58 beta tokens, 47 of them unused anywhere; no forced-colors coverage. |
| Engineering maturity | 8.5 / 10 | Production-ready | 17 interaction checks pass in Chromium, Firefox and WebKit; the home page, table, navbar and canvas clean at 320, 390, 768 and 1280 in all three engines; reduced motion honoured in all three; tooltip teardown fixed with a regression check. Deductions: 2 Firefox ViewTransition console messages from the browser itself; no forced-colors block. |
| AI readiness | Partial (not scored) | Machine-readable surface passes; model behaviour fails | llms.txt (46 links, all valid), llms-full.txt, sitemap.xml (150 URLs), robots.txt (AI crawlers allowed) and JSON-LD pass. One real generation from `qwen2.5-coder:3b` invented 9 custom elements and 10 classes; a 5-prompt run could not finish in reasonable time on this CPU. |

## 1. Design-system maturity: 8.0 / 10

### What was measured

- **Tokens:** 345 total, 156 primitive (138 pass, 18 beta) and 189 semantic (149 pass, 40 beta). All 345 are defined in `_core/atlas.css` and every token a component references resolves; 0 tokens missing from CSS and 0 CSS token definitions outside the token files.
- **Beta tokens:** 58 beta in all. 47 of the 58 are never referenced anywhere (not in CSS, the script, the specs or a contrast pair); 11 are used only in CSS; 0 appear in a spec token list and 0 in a contrast pair. Most are chart, code-palette and density roles already labelled Beta in the token docs.
- **Component specs:** 122 specifications = 116 components + 2 foundations + 4 templates, every specification with an accessibility section and at least one example (510 examples in all), and every component with its stylesheet section (116 component sections in CSS). 0 declared variants without a CSS rule or script hook, 0 documented states whose selector is missing, 0 missing anatomy selectors, 0 specifications that use a beta token.
- **Classes:** 833 classes in the published class list, 786 present in the stylesheet; the other 47 are state and helper classes applied only by the script. 0 CSS classes missing from the list, 0 unknown classes in the 510 examples.
- **Examples hygiene:** 0 images missing `alt`, 0 buttons without `type`, 0 duplicate ids, 0 external links without `rel`.
- **Contrast:** the build's 120 documented contrast pairs pass. A browser sweep over the rendered pages checked 2,337 text/background pairs (669 over gradients skipped) and found 0 below 4.5:1, lowest 4.85:1.
- **Runtime accessibility:** 510 pages scanned. 0 images without alt, 0 broken ARIA references, 0 duplicate ids, 0 nested interactive elements, 0 positive tabindex, 0 table headers without scope, 0 labels without a control. 7 missing accessible names remain, all on visually hidden native inputs that back custom controls (2 color pickers, 3 tag inputs, 2 time pickers), not controls a user or screen reader operates directly.
- **Stylesheet shape:** 124 CSS sections (116 component sections), 4 `!important` declarations, 48 reduced-motion blocks, 91 focus-visible rules, 147 media queries, 0 forced-colors blocks. 40 local `--atlas-*` component properties (for example `--atlas-container-pad`, `--atlas-dialog-max-inline-size`) are optional per-component knobs read only with fallbacks; they are not design tokens.

### Findings, ranked

1. **Fixed in 1.44.1: light-theme disabled text contrast.** `color.text.disabled` on `color.bg.disabled` read 4.29:1 with `color.neutral.600`; it moved to `neutral.700` and now reads 5.99:1. Evidence: the 1.44.1 contrast sweep reports 0 violations and a lowest ratio of 4.85:1 across 2,337 pairs.
2. **Open, decision: 58 beta tokens, 47 unused anywhere.** They are already marked beta and labelled in the docs; the next step is a keep-or-prune decision per family (chart scales, code palette, density steps) rather than carrying them silently.
3. **Open, low: 7 hidden native inputs without an accessible name.** Color picker (2), tag input (3), time picker (2). Each is visually hidden behind a custom control that carries the name, so no user-facing failure was observed; giving the backing input `aria-hidden` or a name is cleanup.
4. **Note: no forced-colors stylesheet.** 0 `@media (forced-colors)` blocks in the stylesheet; Windows high-contrast users get the browser defaults.

## 2. Engineering maturity: 8.5 / 10

### What was measured

- **Interaction checks, all 3 engines (17 each):** load with no errors, `window.Atlas` API exports match the documented API, dialog, tabs by click and arrow keys, accordion, menu open with Escape and focus return, tooltip on focus and on hover, combobox, date picker, toast, command palette, tree view, theme API, double-init without doubled events, re-initialisation on dynamic content, home console clean.
- **Overflow matrix:** the home page, table, navbar and canvas at 320, 390, 768 and 1280 px: no horizontal overflow in Chromium, Firefox or WebKit.
- **Reduced motion:** media query matched, duration tokens collapse to 0.01 ms, animations off, in all three engines.
- **Console:** 0 errors in Chromium and WebKit; 2 in Firefox, both `InvalidStateError: Skipped ViewTransition due to document being hidden` from the browser's own reload view-transition handling.

### Findings, ranked

1. **Fixed in 1.44.1: tooltip teardown.** Removing a tooltip or its trigger while the show delay is pending threw `InvalidStateError` in WebKit from `showPopover` on a disconnected element. The tooltip now returns early when its element or trigger is disconnected, skips the popover close when disconnected, and clears both timers on teardown. Smoke adds a regression check that removes the trigger mid-delay and fails on any console error; it passes in all three engines.
2. **Fixed in 1.44.1: lightbox thumbnails unnamed.** Triggers with no text and no label now receive `aria-label` from the image alt or caption; 0 visible controls are left unnamed.
3. **Fixed in 1.44.1: data-grid header cells.** The three data-grid examples now give every column header `scope="col"`; the runtime sweep reports 0 table headers without scope.
4. **Fixed in 1.44.1: smoke API-surface check.** Smoke now compares `window.Atlas` exports against the documented API list and passes in all three engines.
5. **Fixed in 1.44.1: stray `atlas-inline-edit__` class.** The class list no longer carries names ending in `__`; 833 classes remain.
6. **Fixed in 1.44.1: empty route JSON-LD placeholder.** The static `<script id="ds-route-ld">{}</script>` is gone from `index.html`; the route renderer creates the BreadcrumbList script on navigation, and the build check follows the script's `getElementById('ds-route-ld')`.
7. **Open, browser-level: Firefox ViewTransition console noise.** Two messages on reload, not raised by Chromium or WebKit and not from Atlas code; the canvas proof ignores this one message for Firefox only.
8. **Open, low: no forced-colors block** (same as maturity).

## 3. AI readiness: Partial (not scored)

### Structural checks (pass)

- **llms.txt:** 8,074 bytes, 46 links, all HTTPS, all 46 route targets resolve to real guide, foundation or component routes; mentions all 8 sections (Accessibility, AI agents, Bring your own LLM, Tokens, Components, Start here, Heuristic, Branding).
- **llms-full.txt:** 666,694 bytes; pack `_core/atlas.md` 305,036 bytes. No stale version strings and no leftover banking, Arabic, RTL, Conventional, Islamic or beneficiary wording in the HTML, CSS, data or machine files.
- **sitemap.xml:** 150 URLs, all on the site, 0 off-site. **robots.txt:** allows all and names GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User and anthropic-ai explicitly.
- **Structured data:** SoftwareApplication, WebSite and Organization JSON-LD blocks in `index.html`, plus a BreadcrumbList injected per route; the 1.44.1 build's machine-contract check passes (174 `<time datetime>` elements and 3 JSON-LD blocks in `index.html`).
- **Docs:** 10 files in `_core/docs`, 0 broken relative links.

### Real model test (fail on behaviour)

- **Setup:** `qwen2.5-coder:3b` served by Ollama on 127.0.0.1:11434 on this MacBook (Intel i5, CPU only). The system prompt is 42,158 characters, about 10,540 tokens (the rules plus the full class list and component summaries).
- **One real generation** (prompt: "a sign-in card with email, password and a Sign in button") took about 6 min 45 s: 311 s to read the 10,572-token prompt and 89 s to write 396 tokens. The reply used 9 invented custom elements (`<atlas-card>`, `<atlas-box>`, `<atlas-form>`, `<atlas-field>`, `<atlas-field-control>`, `<atlas-field-part>`, `<atlas-field__label>`, `<atlas-input>`, `<atlas-button>`) and 10 invented classes (`atlas-card__header--small`, `atlas-box--small`, `atlas-form--stacked`, `atlas-field--stacked`, `atlas-field-control--stacked`, `atlas-field-part--stacked`, `atlas-type-label--stacked`, `atlas-input--stacked`, `atlas-button--primary`, `atlas-button--stacked`); only 2 real classes were used (`atlas-card__header`, `atlas-type-h2`). No non-Atlas class, style, script or inline style appeared.
- **Five-prompt run:** stopped, not completed. At the measured speed (about 37 prompt tokens per second) the prompt alone costs over 4 minutes per request before any output, so a 5-prompt run could not finish in reasonable time on this CPU. There is no 5-prompt pass rate; a single real response is not a statistical pass rate.
- **What the Canvas does with it:** the Generate with AI sanitiser strips style, script and link tags, inline styles, event handlers, remote `src` and every class outside the known Atlas set (proved with mock servers in the canvas proof). Invented class names therefore do not survive, but custom element tags are not on a tag allowlist and would land as inert unknown elements. The risk this shows is usefulness, not injected script: a 3B model does not follow the pack, and larger models remain untested.

### Verdict and risk

AI readiness is **partial**. The site and pack expose a clean machine-readable surface that an agent or crawler can fetch and parse. Whether a local model can build with it is unproven: the one measured generation failed the rule that only real Atlas classes and elements are used and that variants are `data-*` attributes, and the 5-prompt benchmark did not complete. Treat "Generate with AI" on a 3B model as a toy, and do not claim AI generation is reliable until a model that fits the prompt completes the 5-prompt run inside the contract.

## Fixes shipped in 1.44.1

1. Tooltip timer teardown and disconnected-element guards (`_core/src/028-tooltip.js`) with a smoke regression check.
2. Lightbox thumbnail accessible names (`_core/src/079-lightbox.js`).
3. Data-grid example column headers `scope="col"`.
4. Light-theme disabled text contrast, `neutral.600` to `neutral.700` (4.29:1 to 5.99:1).
5. Smoke check that `window.Atlas` exports match the documented API.
6. Stray `atlas-inline-edit__` class removed from the generated class list.
7. Empty route JSON-LD placeholder removed; BreadcrumbList created on navigation; build check updated.

No component, token or route was added or removed; the counts stay 122 specifications and 345 tokens.
