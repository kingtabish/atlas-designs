# Changelog

Every release of Atlas Designs, newest first. The build writes this file from `releases` in `_core/atlas.data.js`: add an entry there and run `node _core/build.mjs`.

## 1.5.1 — 15 Dec 2026

Coachmark title inherited the page ink on its inverse surface (1.00:1, invisible) and its example used a ghost button that measured 1.63; disabled text raised to 3:1 or better in both themes, with four disabled pairs now held by the build.

## 1.5.0 — 15 Dec 2026

Release tracking begins: since dates recorded, a changelog and Git tags per release, guessed deep links say so instead of showing Overview, carousel no longer makes a partly visible slide unreachable, and the build enforces the ready bar.

## 1.4.2 — 15 Dec 2026

Dialog beforeclose always carries source, popover documents its blur close reason, data grid documents the source of its resize event.

## 1.4.1 — 15 Dec 2026

Listbox Ctrl+A guarded: no selection when the list is locked or empty, and an announcement always has an option to name.

## 1.4.0 — 15 Dec 2026

Responsive pass: bottom-navigation labels wrap instead of truncating at 320, stacked table captions span the card, and the smoke test gained a seven-width gate.

## 1.3.2 — 15 Dec 2026

Inline presentation removed from every example; a component's own custom properties stay, because they are its API.

## 1.3.1 — 15 Dec 2026

The smoke test was loading the wrong route form and would have passed while testing nothing; it now also fails when a route falls back to Overview.

## 1.3.0 — 15 Dec 2026

A smoke test ships: every specification loaded in a real browser, failing on a console error.

## 1.2.1 — 14 Dec 2026

Meter example given a real accessible name, progress-circle and split-pane setters refuse a non-number, and a build check for id references that resolve to nothing.

## 1.2.0 — 14 Dec 2026

Four patterns added: show-more, load-more, datetime, count. The script split into 83 source modules that the build assembles byte-identically.

## 1.1.0 — 14 Dec 2026

Four components added: footer, coachmark, captcha, affix.

## 1.0.3 — 14 Dec 2026

Eight code findings fixed in the script, including the shared enhancer registering a component that never initialised.

## 1.0.2 — 14 Dec 2026

Sizes and variants reconciled across 24 specifications, two build checks added (a state names a class that exists; a variant is styled or hooked), Node floor moved to 22 LTS.

## 1.0.1 — 14 Dec 2026

Duplicate ids in the combobox and date-picker examples, Accessibility wording corrected for native elements, missing licence files, and the build no longer leaves a superseded reference file behind.

## 1.0.0 — 14 Dec 2026

First stable release: all 99 specifications promoted, eight CSS and script defects fixed, one import pack and the Figma variable export.
