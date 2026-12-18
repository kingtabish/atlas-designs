<!-- Atlas Design RFC. Every change to core arrives as this pull request, using this one template. The owner approves before merge. -->

## Summary

One or two sentences: what changes and why.

## Semver type

- [ ] Patch: fix, wording, docs (no API change)
- [ ] Minor: new token, component, export, doc or optional attribute (backward compatible)
- [ ] Major: breaking change (removed or renamed token, class, attribute or contract field) with a deprecation path and the CHANGELOG list of removals

## Platforms affected

- [ ] Web (plain HTML)
- [ ] iOS (SwiftUI, UIKit)
- [ ] Android (Jetpack Compose)
- [ ] Flutter
- [ ] React Native
- [ ] Desktop native: macOS
- [ ] Desktop native: Windows
- [ ] Email
- [ ] Embedded and automotive
- [ ] Conversational and voice
- [ ] Tokens only (all platforms through the generated exports)

## What changes

- Tokens (`primitives.json`, `semantics.json`, `component-tokens.json`, `contrast-high.json`):
- Components or specs (`_core/atlas.data.js`, `_core/atlas.css`, `_core/atlas.js`):
- Contracts or validator:
- Platform exports (`_core/platforms.mjs`):
- Docs and pack:

## Semantics and naming

The semantic role each new or changed name carries. One token per value. Product code uses semantic tokens only, never raw primitives.

## Deprecation

If anything is removed or renamed: what is deprecated, what replaces it, and which MAJOR release removes it. Nothing is removed in the release that first marks it deprecated.

## Accessibility

- [ ] axe-core gate passes (`node _core/a11y.mjs`): zero serious or critical violations
- Keyboard map and focus behaviour:
- Contrast in light, dark, high-contrast light and high-contrast dark:

## Verification

- [ ] `node _core/build.mjs --check`
- [ ] `node --check` on every `_core/*.mjs` and `_core/atlas.js`
- [ ] `node _core/validate.mjs` good fixture passes, bad fixture fails
- [ ] `node _core/smoke.mjs --harness`
- [ ] `node _core/smoke.mjs --browser chromium`, `--browser firefox`, `--browser webkit`
- [ ] `node _core/smoke.mjs --widths`
- [ ] `node _core/canvas-proof.mjs` (Chromium, Firefox, WebKit)
- [ ] `node _core/a11y.mjs`
- [ ] `node _core/visual.mjs` (or `--update` with the new baselines attached)
- [ ] `node _core/kit.mjs`

## Changelog

The release summary added to `releases` in `_core/atlas.data.js` (the build writes CHANGELOG.md from it).

## Telemetry

Atlas ships no telemetry and no network calls; this change adds none. Any addition needs the owner explicit approval in this RFC and is off by default.
