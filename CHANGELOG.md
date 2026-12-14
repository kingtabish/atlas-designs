# Atlas Designs: review log

## 1.0.1, 14 December 2026

Fixed, with the reason each one mattered:

1. **Duplicate ids in two examples.** The second combobox example reused `c1` and `c1-list`, and the second date-picker example reused `d1`, while the first example on the same page already used them. Two elements with one id is invalid HTML, and the label's `for` and the input's `list` then point at whichever comes first. The second examples now use `c1-b`, `c1-list-b` and `d1-b`.
2. **The Accessibility page overclaimed.** It said every component lists its roles and ARIA. Twenty-one components are built on native elements (button, details, nav, header, dl, kbd, section, input) and correctly carry no role of their own, so the sentence now says that instead of implying a gap.
3. **Font licences were promised but missing.** The folder table says each font ships with its SIL Open Font License; the two files were not there. `_core/assets/fonts/abeezee/OFL.txt` and `_core/assets/fonts/noto-sans-arabic/OFL.txt` now ship with the fonts.
4. **The build left superseded reference files behind.** A version bump wrote `atlas-1.0.1.md` and kept `atlas-1.0.0.md` beside it. The build now removes any other `atlas-<version>.md` in `_core`, so the folder always holds exactly one.

## What was checked and found sound

- **Every specification complete:** 99 of 99 have a description, a canonical example, anatomy, variants, states, keyboard, tokens used, do and don't, related components, a11y block and minimum target. No empty fields, no duplicate spec names.
- **Tokens:** 202 primitives and 404 semantic, every reference resolves, no loop, no primitive pointing at a role. No stylesheet rule uses a raw colour: the only hex values outside section 3 sit in code comments and a demo attribute.
- **`!important`:** one rule, the Reset, exactly as the Architecture page states.
- **Classes:** every class used in an example, a guide or `index.html` exists in the stylesheet. The classes that appear only in the stylesheet are documented utility ranges (`atlas-type-*`, `atlas-bg-*`, `atlas-clamp-*` and the like) or the deliberate `atlas-dl` alias for `atlas-description-list`, so none were removed.
- **Examples:** every example parses; no unclosed elements, no stray end tags, and ids are now unique per page.
- **Docs:** every cross-link between `docs/*.md` resolves; no TODO, lorem, placeholder or beta status anywhere in the data.
- **Build:** `node _core/build.mjs --check` passes; `node --check` passes on `atlas.js`; the stylesheet's braces and parentheses balance; the 105 section headings are unchanged.
- **Figma export:** seven files, each valid JSON, and the token set is identical across the modes of one collection, which is what Figma requires to create a variable.
- **Consistency:** 99 = 97 + 2 everywhere; version 1.0.1 in the CSS, the JS, the reference file, the docs and the Figma README.

## Known limits, by design

- 48 of the 606 tokens cannot become Figma variables: 12 shadows, 8 easing curves, the font weight, and 27 dimensions measured in em or ch. Figma has no variable type for them. They stay in the source token files and the CSS.
- The Figma theme collection carries every token at the default density and full motion; density and motion are separate collections because Figma applies one mode per collection.
- The CSS rules and the JS are not reproduced inside `atlas-1.0.1.md`; the import pack names every class, attribute and token and points at the two files it travels with.
