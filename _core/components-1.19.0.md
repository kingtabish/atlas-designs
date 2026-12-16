# Atlas Designs components, v1.19.0

The component layer on its own: every component, what it is for, the markup to paste and the
classes it owns. Include `_core/atlas.css` and `_core/atlas.js` beside it and the components work.
Tokens, guides and templates are in the full pack (`atlas.md`).

Every example below is real markup that ships in the docs, not a sketch: paste it and it renders.

Rules

1. Link `_core/atlas.css` then `_custom/custom.css`, and load `_core/atlas.js`, exactly as above. Never copy, inline or re-declare the stylesheet, and never define a --atlas-* variable yourself.
2. Every atlas-* class you write must appear in this file or in the Class index at the end. If something you need has no entry, say so and compose from the layout primitives; never invent a class (atlas-input, atlas-hero, atlas-section and atlas-page-head do not exist).
3. Copy the markup exactly; change text, values, ids and href only. Variants are data-* attributes with the listed values only. Drop preview-only inline styles and add none of your own.
4. Custom CSS only in `_custom/custom.css`, semantic tokens only, no hex value, no !important, never restyling a component class.
5. Every page: doctype, lang and dir, one h1, landmarks, a skip link, headings in order, a label on every field, no control under 24px; in a dl, dt comes before dd.
6. Before returning, check: no <style> block, the asset links present, every atlas- class in the index, no hex or rgb() colours, no --atlas- variable in :root, no inline style on a component.

## show-more

A details element whose summary carries the excerpt and the toggle, so long text opens and closes with no script.

Parts:

- `.atlas-show-more` — root
- `.atlas-show-more__summary` — summary
- `.atlas-show-more__excerpt` — excerpt
- `.atlas-show-more__label` — label
- `.atlas-show-more__more` — more

Example: Closed, with the excerpt showing

```html
<details class="atlas-show-more">
  <summary class="atlas-show-more__summary">
    <span class="atlas-show-more__excerpt">A scheduled transfer moves money on a date you choose, repeating until you stop it.</span>
    <span class="atlas-show-more__label"><span class="atlas-show-more__label-closed">Show more</span><span class="atlas-show-more__label-open">Show less</span></span>
  </summary>
  <div class="atlas-show-more__more">
    <p>It runs at 06:00 on the day, uses the balance available at that moment, and sends a receipt by email. If the balance is short, the transfer waits until the next run.</p>
  </div>
</details>
```

## load-more

The control that appends the next page of a list, with a status line saying how much is shown and how much is left.

Parts:

- `.atlas-load-more` — root
- `.atlas-load-more__status` — status

Example: More to load

```html
<div class="atlas-load-more">
  <p class="atlas-load-more__status" role="status">Showing 20 of 84 accounts</p>
  <button type="button" class="atlas-button" data-variant="secondary">Load 20 more</button>
</div>
```

## datetime

A date field and a time field presented as one labelled group, with the time zone named in words rather than assumed.

Parts:

- `.atlas-datetime` — root
- `.atlas-datetime__label` — label
- `.atlas-datetime__fields` — fields
- `.atlas-datetime__field` — field
- `.atlas-datetime__zone`, optional — zone

Example: Date and time in one row

```html
<div class="atlas-datetime" role="group" aria-labelledby="dt1-label">
  <span class="atlas-datetime__label" id="dt1-label">Pickup</span>
  <div class="atlas-datetime__fields">
    <input type="date" class="atlas-text-field atlas-datetime__field" aria-label="Pickup date">
    <input type="time" class="atlas-text-field atlas-datetime__field" aria-label="Pickup time">
  </div>
  <p class="atlas-datetime__zone">Dubai time, GMT+4</p>
</div>
```

## count

A number in a pill: on its own, or pinned to the corner of a control to show how many items are waiting.

Parts:

- `.atlas-count` — root

Example: Standalone

```html
<p class="atlas-type-body">Unread messages <span class="atlas-count">12</span></p>
```

## footer

Page footer: a row of links, an optional legal line, and a top rule. <footer> at body level is the contentinfo landmark.

Parts:

- `.atlas-footer` — root
- `.atlas-footer__inner` — inner
- `.atlas-footer__links`, optional — links
- `.atlas-footer__legal`, optional — legal

Example: Links and legal line

```html
<footer class="atlas-footer">
  <div class="atlas-footer__inner">
    <nav class="atlas-footer__links" aria-label="Footer">
      <a href="#privacy">Privacy</a>
      <a href="#terms">Terms</a>
      <a href="#accessibility">Accessibility</a>
      <a href="#contact">Contact</a>
    </nav>
    <p class="atlas-footer__legal">© 2026 Atlas Designs</p>
  </div>
</footer>
```

## coachmark

Anchored bubble that points at one control: a step counter, a title, a body and its actions. Place it against the element it describes.

Parts:

- `.atlas-coachmark` — root
- `.atlas-coachmark__step`, optional — step
- `.atlas-coachmark__title` — title
- `.atlas-coachmark__body`, optional — body
- `.atlas-coachmark__actions`, optional — actions
- `.atlas-coachmark__arrow`, optional — arrow

Example: Pointing down at a control

```html
<div class="atlas-coachmark" data-placement="bottom" role="dialog" aria-labelledby="cm1-title" aria-describedby="cm1-body">
  <span class="atlas-coachmark__arrow" aria-hidden="true"></span>
  <p class="atlas-coachmark__step">Step 1 of 3</p>
  <h3 class="atlas-coachmark__title" id="cm1-title">Set a monthly limit</h3>
  <p class="atlas-coachmark__body" id="cm1-body">Cap what leaves this account each month. You can change it whenever you like.</p>
  <div class="atlas-coachmark__actions">
    <button type="button" class="atlas-button" data-variant="secondary">Skip</button>
    <button type="button" class="atlas-button" data-variant="primary">Next</button>
  </div>
</div>
```

## captcha

The slot for a provider's challenge: a labelled box, the challenge, a refresh control and a status line that states the outcome in words.

Parts:

- `.atlas-captcha` — root
- `.atlas-captcha__row` — row
- `.atlas-captcha__challenge`, optional — challenge
- `.atlas-captcha__label` — label
- `.atlas-captcha__refresh`, optional — refresh
- `.atlas-captcha__status` — status

Example: Unchecked

```html
<div class="atlas-captcha" role="group" aria-label="Verification">
  <div class="atlas-captcha__row">
    <label class="atlas-captcha__label"><input type="checkbox"> I am not a robot</label>
    <span class="atlas-captcha__challenge" aria-hidden="true">7 + 4</span>
    <button type="button" class="atlas-captcha__refresh" aria-label="New challenge">↻</button>
  </div>
  <p class="atlas-captcha__status" aria-live="polite">Tick the box to continue.</p>
</div>
```

## affix

A text control with a fixed start or end part: a currency code, a unit, a domain. The input keeps .atlas-text-field; the parts are spans.

Parts:

- `.atlas-affix` — root
- `.atlas-affix__item` — item
- `.atlas-affix__control` — control

Example: Currency at the start

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="af1">Transfer amount</label>
  <div class="atlas-affix">
    <span class="atlas-affix__item">AED</span>
    <input class="atlas-text-field atlas-affix__control" id="af1" name="amount" inputmode="decimal" placeholder="0.00">
  </div>
</div>
```

## button

Action button with primary, secondary, ghost, danger, link, inverse and ghost-inverse looks, three sizes and a loading state.

Parts:

- `.atlas-button` (button) — root
- `.atlas-button__icon` (svg), optional — icon

Example: Canonical

```html
<button type="button" class="atlas-button" data-variant="primary">Save changes</button>
```

## button-group

Group of related buttons with one label. Not a toolbar: each button stays a tab stop.

Parts:

- `.atlas-button-group` (div) — root
- `.atlas-button` (button) — button

Example: Canonical

```html
<div class="atlas-button-group" role="group" aria-label="Document actions">
  <button type="button" class="atlas-button" data-variant="secondary">Edit</button>
  <button type="button" class="atlas-button" data-variant="secondary">Share</button>
</div>
```

## calendar

Inline month grid for picking one date. Native date input as fallback, APG grid keyboard, min, max, disabled dates, week start and RTL.

Parts:

- `.atlas-calendar` (div) — root
- `input[type="date"]` (input), optional — fallback
- `.atlas-calendar__months` (div (built by JS)), optional — months
- `.atlas-calendar__header` (div (built by JS)), optional — header
- `.atlas-calendar__nav` (button (built by JS)), optional — nav
- `.atlas-calendar__grid` (table role=grid (built by JS)), optional — grid
- `.atlas-calendar__day` (button in td role=gridcell (built by JS)), optional — day

Example: Canonical

```html
<div class="atlas-calendar" data-atlas-calendar data-atlas-name="due" data-atlas-value="2026-12-09" aria-label="Due date">
  <input type="date" name="due" value="2026-12-09">
</div>
```

## checkbox

Native checkbox repainted with a check or dash glyph. Supports indeterminate and select-all.

Parts:

- `.atlas-checkbox` (label) — root
- `.atlas-checkbox__input` (input) — input
- `.atlas-checkbox__label` (span) — label
- `.atlas-checkbox__hint` (span), optional — hint

Example: Canonical

```html
<label class="atlas-checkbox">
  <input class="atlas-checkbox__input" type="checkbox" name="terms">
  <span class="atlas-checkbox__label">I accept the terms</span>
</label>
```

## color-picker

Colour picker with a saturation and brightness area, hue and opacity sliders, hex field and preset swatches. Fully keyboard operable.

Parts:

- `.atlas-color-picker` (div role=group) — root
- `.atlas-color-picker__input` (input type=color) — input
- `.atlas-color-picker__area` (div (added by JS)), optional — area
- `.atlas-color-picker__thumb` (span role=slider (added by JS)), optional — thumb
- `.atlas-color-picker__hue` (div (added by JS)), optional — hue
- `.atlas-color-picker__alpha` (div (added by JS)), optional — alpha
- `.atlas-color-picker__preview` (span (added by JS)), optional — preview
- `.atlas-color-picker__hex` (input type=text (added by JS)), optional — hex
- `.atlas-color-picker__swatch` (button (added by JS)), optional — swatch

Example: Canonical

```html
<div class="atlas-color-picker" data-atlas-color-picker role="group" aria-label="Brand colour"
     data-atlas-swatches="#b42318, Amber=#b54708, #1f6f4a, #175cd3">
  <input class="atlas-color-picker__input" type="color" name="brand" value="#1f6f4a">
</div>
```

## combobox

Editable combobox with filtered listbox, select-only variant, async options and chips for multiple.

Parts:

- `atlas-combobox` (atlas-combobox) — root
- `.atlas-combobox__control` (div), optional — control
- `.atlas-combobox__input` (input) — input
- `.atlas-combobox__toggle` (button), optional — toggle
- `.atlas-combobox__listbox` (ul), optional — listbox
- `.atlas-combobox__option` (li), optional — option
- `.atlas-combobox__chip` (span), optional — chip

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="c1">Country</label>
  <atlas-combobox name="country">
    <input class="atlas-combobox__input" id="c1" list="c1-list" autocomplete="off" placeholder=" ">
    <datalist id="c1-list"><option value="Egypt"><option value="Jordan"></datalist>
  </atlas-combobox>
</div>
```

## country-select

Country picker over all 249 ISO 3166-1 countries, with a flag and a dialling code, searching by name, code or dialling code. The combobox, not a second interaction.

Parts:

- `atlas-country-select` (atlas-country-select) — root
- `.atlas-combobox__input` (input) — input
- `.atlas-combobox__listbox` (ul), optional — listbox
- `.atlas-combobox__option` (li), optional — option
- `.atlas-country-select__flag` (span), optional — flag
- `.atlas-country-select__name` (span), optional — name
- `.atlas-country-select__dial` (span), optional — dial

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="cs1">Country of residence</label>
  <atlas-country-select name="country" value="AE">
    <input class="atlas-combobox__input" id="cs1" placeholder="Search a country, a code or a dialling code">
  </atlas-country-select>
  <p class="atlas-field__hint">Type in, in, ind or 91 for India. The field posts the two-letter code.</p>
</div>
```

## copy-button

Button that copies text to the clipboard, with a selection fallback, then confirms with an icon, label and live-region announcement.

Parts:

- `.atlas-copy-button` (button (with .atlas-button or .atlas-icon-button)) — root
- `.atlas-copy-button__icon` (span (built by JS)), optional — icon
- `.atlas-copy-button__label` (span (built by JS)), optional — label

Example: Text button and icon button

```html
<div class="atlas-stack" data-gap="5">
  <div class="atlas-field">
    <span class="atlas-field__label" id="cb-key-label">API key</span>
    <div class="atlas-cluster" data-gap="2">
      <code id="cb-key" aria-labelledby="cb-key-label">ak_live_51Hx7Q2eZvKYlo2C</code>
      <button type="button" class="atlas-icon-button atlas-copy-button" data-variant="secondary"
              data-atlas-copy-button data-atlas-copy-target="#cb-key" aria-label="Copy API key"></button>
    </div>
  </div>
  <div>
    <button type="button" class="atlas-button atlas-copy-button" data-variant="secondary"
            data-atlas-copy-button data-atlas-copy-text="GB33 BUKB 2020 1555 5555 55">Copy IBAN</button>
  </div>
</div>
```

## date-picker

Date field with typed entry and a calendar dialog. Range, min/max, locale and calendar system.

Parts:

- `atlas-date-picker` (atlas-date-picker) — root
- `.atlas-date-picker__control` (div) — control
- `.atlas-date-picker__input` (input) — input
- `.atlas-date-picker__toggle` (button), optional — toggle
- `.atlas-date-picker__popup` (div), optional — popup
- `.atlas-date-picker__grid` (table), optional — grid
- `.atlas-date-picker__day` (button), optional — day

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="d1">Start date</label>
  <atlas-date-picker name="start" min="2026-01-01">
    <input type="date" id="d1">
  </atlas-date-picker>
</div>
```

## date-range

Inline range calendar with one or two months, optional presets, hover and keyboard preview and a live summary. Start and end submit as two values.

Parts:

- `.atlas-date-range` (div) — root
- `input[type="date"]` (input x2), optional — fallback
- `.atlas-date-range__presets` (div (built from data-atlas-presets)), optional — presets
- `.atlas-date-range__calendars` (div (built by JS; month grid parts are .atlas-calendar__*)), optional — calendars
- `.atlas-date-range__summary` (div (built by JS)), optional — summary
- `.atlas-date-range__clear` (button (built by JS)), optional — clear

Example: Canonical

```html
<div class="atlas-date-range" data-atlas-date-range data-atlas-months="2"
  data-atlas-name-start="from" data-atlas-name-end="to"
  data-atlas-value="2026-12-01/2026-12-09" aria-label="Report period">
  <input type="date" name="from" value="2026-12-01">
  <input type="date" name="to" value="2026-12-09">
</div>
```

## error-summary

Region at the top of a form that lists every error as a link to its field.

Parts:

- `.atlas-error-summary` (section) — root
- `.atlas-error-summary__title` (h2) — title
- `.atlas-error-summary__list` (ul) — list
- `.atlas-error-summary__link` (a) — link

Example: Canonical

```html
<section class="atlas-error-summary" aria-labelledby="es-t" data-atlas-form="signup" hidden>
  <h2 class="atlas-error-summary__title" id="es-t"></h2>
  <ul class="atlas-error-summary__list"></ul>
</section>
```

## fab

Floating action button: the one primary action of a screen. Sizes, extended with label, position helper with safe areas, tooltip for icon-only.

Parts:

- `.atlas-fab` (button) — root
- `.atlas-fab > svg` (svg), optional — icon
- `.atlas-fab__label` (span), optional — label
- `.atlas-tooltip` (div), optional — tooltip

Example: Sizes, variants and shapes (icon-only)

```html
<div class="atlas-cluster" data-align="center">
  <button type="button" class="atlas-fab" aria-label="Create"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 4v12M4 10h12"/></svg></button>
  <button type="button" class="atlas-fab" data-variant="secondary" data-size="sm" aria-label="Edit"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m12.5 4.5 3 3L7 16H4v-3z"/></svg></button>
  <button type="button" class="atlas-fab" data-variant="accent" data-shape="square" aria-label="Compose message"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="14" height="10" rx="1.5"/><path d="m3.5 6 6.5 5 6.5-5"/></svg></button>
  <button type="button" class="atlas-fab" data-size="lg" aria-label="New chart"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 16V9M10 16V4M16 16v-5"/></svg></button>
</div>
```

## field

Wrapper that joins label, hint, control, error and counter and wires them with aria-describedby.

Parts:

- `.atlas-field` (div|fieldset) — root
- `.atlas-field__label` (label|legend) — label
- `.atlas-field__hint` (p), optional — hint
- `.atlas-field__control` (div), optional — control
- `.atlas-field__error` (p), optional — error
- `.atlas-field__counter` (p), optional — counter
- `.atlas-field__required` (span), optional — required

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="email">Email <span class="atlas-field__required">(required)</span></label>
  <p class="atlas-field__hint">We never share it.</p>
  <input class="atlas-text-field" id="email" type="email" autocomplete="email" required>
  <p class="atlas-field__error" hidden>Enter a valid email.</p>
</div>
```

## file-upload

File chooser with an additive drop zone, validation, and a file list whose rows outlive the chooser: a type label, uploading, done and failed rows with a retry.

Parts:

- `.atlas-file-upload` (div) — root
- `.atlas-file-upload__zone` (div), optional — zone
- `.atlas-file-upload__input` (input) — input
- `.atlas-file-upload__list` (ul), optional — list
- `.atlas-file-upload__item` (li), optional — item
- `.atlas-file-upload__name` (span) — name
- `.atlas-file-upload__type` (span), optional — type
- `.atlas-file-upload__meta` (span), optional — meta
- `.atlas-file-upload__state` (span), optional — state
- `.atlas-file-upload__error` (p), optional — error
- `.atlas-progress` (div), optional — progress
- `.atlas-file-upload__remove` (button), optional — remove

Example: Canonical

```html
<div class="atlas-file-upload" data-atlas-max-size="5242880">
  <div class="atlas-file-upload__zone">
    <p class="atlas-file-upload__instructions">Drop files here or choose</p>
    <input class="atlas-file-upload__input" id="f1" name="files" type="file" multiple accept=".pdf,image/*">
  </div>
</div>
```

## filter-bar

Row of applied filter chips with remove buttons, an Add filter menu and Clear all. Announces changes, keeps focus, wraps in narrow containers.

Parts:

- `.atlas-filter-bar` (div role=group) — root
- `.atlas-filter-bar__list` (ul) — list
- `.atlas-filter-bar__chip` (li.atlas-tag) — chip
- `.atlas-tag__remove` (button) — remove
- `.atlas-filter-bar__add` (button aria-haspopup=menu) — add
- `.atlas-menu` (div role=menu (overlays menu)) — menu
- `.atlas-filter-bar__clear` (button), optional — clear
- `.atlas-filter-bar__empty` (p), optional — empty

Example: Canonical

```html
<div class="atlas-filter-bar" data-atlas-filter-bar role="group" aria-label="Filters">
  <ul class="atlas-filter-bar__list" aria-label="Applied filters">
    <li class="atlas-tag atlas-filter-bar__chip" data-atlas-field="status" data-atlas-value="open">
      <span class="atlas-tag__label">Status: Open</span>
      <button type="button" class="atlas-tag__remove" aria-label="Remove filter: Status: Open">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke-width="2"/></svg>
      </button>
    </li>
  </ul>
  <p class="atlas-filter-bar__empty" hidden>No filters applied</p>
  <button type="button" class="atlas-button atlas-filter-bar__add" aria-haspopup="menu"
          aria-expanded="false" aria-controls="fb-menu" popovertarget="fb-menu">Add filter</button>
  <div id="fb-menu" class="atlas-menu" role="menu" popover="auto" aria-label="Add filter" data-atlas-align="start">
    <button type="button" class="atlas-menu__item" role="menuitem"
            data-atlas-field="status" data-atlas-value="closed">Status: Closed</button>
  </div>
  <button type="button" class="atlas-button atlas-filter-bar__clear">Clear all</button>
</div>
```

## icon-button

Square button holding only an icon. Needs aria-label. Hit area grows to 44px on touch.

Parts:

- `.atlas-icon-button` (button) — root
- `svg` (svg) — icon

Example: Canonical

```html
<button type="button" class="atlas-icon-button" aria-label="Add item">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"><path d="M12 5v14M5 12h14" stroke-width="2"/></svg>
</button>
```

## inline-edit

Text that becomes an input in place. Enter or F2 starts editing, Enter saves, Escape cancels, focus returns to the text and the result is announced.

Parts:

- `.atlas-inline-edit` (div) — root
- `.atlas-inline-edit__label` (label), optional — label
- `.atlas-inline-edit__input` (input or textarea) — input
- `.atlas-inline-edit__view` (div (built by JS)), optional — view
- `.atlas-inline-edit__display` (button (span when read only), built by JS), optional — display
- `.atlas-inline-edit__value` (span (built by JS)), optional — value
- `.atlas-inline-edit__icon` (span (built by JS)), optional — icon
- `.atlas-inline-edit__editor` (span (built by JS)), optional — editor
- `.atlas-inline-edit__save` (button (built by JS)), optional — save
- `.atlas-inline-edit__cancel` (button (built by JS)), optional — cancel

Example: Canonical

```html
<div class="atlas-inline-edit" data-atlas-inline-edit>
  <label class="atlas-inline-edit__label" for="ie-name">Project name</label>
  <input class="atlas-inline-edit__input" id="ie-name" value="Atlas redesign" required maxlength="40">
</div>
```

## listbox

Always-visible listbox, single or multiple, with one tab stop and aria-activedescendant.

Parts:

- `.atlas-listbox` (ul|div) — root
- `.atlas-listbox__option` (li) — option
- `.atlas-listbox__group-label` (div), optional — group-label

Example: Canonical

```html
<ul class="atlas-listbox" role="listbox" aria-label="Fruit">
  <li class="atlas-listbox__option" role="option" aria-selected="false">Apple</li>
  <li class="atlas-listbox__option" role="option" aria-selected="false">Pear</li>
</ul>
```

## masked-input

Text field that formats input against a pattern (phone, date, card, ID) with caret-safe editing, paste handling and a screen reader hint.

Parts:

- `.atlas-masked-input` (input (also .atlas-text-field)) — root

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="phone">Phone</label>
  <input class="atlas-text-field atlas-masked-input" id="phone" type="text"
         data-atlas-mask="(###) ###-####" name="phone" aria-describedby="phone-h">
  <p class="atlas-field__hint" id="phone-h">Format: (555) 123-4567. Digits only.</p>
</div>
```

## number-field

Numeric input with optional pointer-only steppers, Page Up/Down big step and tabular digits.

Parts:

- `.atlas-number-field` (div) — root
- `.atlas-number-field__input` (input) — input
- `.atlas-number-field__step` (button), optional — step
- `.atlas-number-field__unit` (span), optional — unit

Example: Canonical

```html
<div class="atlas-number-field" data-atlas-steppers>
  <input class="atlas-number-field__input" id="qty" name="qty" type="number" min="0" max="99" value="1">
</div>
```

## password-field

Password input with a show/hide toggle. Paste and password managers always work.

Parts:

- `.atlas-password-field` (div) — root
- `.atlas-password-field__input` (input) — input
- `.atlas-password-field__toggle` (button) — toggle

Example: Canonical

```html
<div class="atlas-password-field">
  <input class="atlas-password-field__input" id="pw" name="password" type="password" autocomplete="current-password">
  <button type="button" class="atlas-password-field__toggle" aria-label="Show password" aria-pressed="false">
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" data-icon="show"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke-width="2"/></svg>
  </button>
</div>
```

## pin-input

One-time code and PIN input. One real input behind a cell frame, or split digits for RTL. 4 for a card PIN, 6 for a one-time code.

Parts:

- `.atlas-pin-input` (div) — root
- `.atlas-pin-input__input` (input) — input
- `.atlas-pin-input__frame` (span), optional — frame
- `.atlas-pin-input__cell` (span), optional — cell
- `.atlas-pin-input__digit` (input), optional — digit

Example: Canonical

```html
<div class="atlas-pin-input" data-atlas-length="6">
  <span class="atlas-pin-input__frame" aria-hidden="true"><span class="atlas-pin-input__cell"></span><span class="atlas-pin-input__cell"></span><span class="atlas-pin-input__cell"></span><span class="atlas-pin-input__cell"></span><span class="atlas-pin-input__cell"></span><span class="atlas-pin-input__cell"></span></span>
  <input class="atlas-pin-input__input" id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Code, 6 digits">
</div>
```

## passkey-button

A real button for signing in with a passkey, with the states the ceremony goes through and a plain fallback where the browser has no WebAuthn.

Parts:

- `atlas-passkey-button` (atlas-passkey-button) — root
- `.atlas-passkey-button__action` (button) — action
- `.atlas-passkey-button__icon` (span), optional — icon
- `.atlas-passkey-button__status` (span), optional — status
- `.atlas-passkey-button__fallback` (p), optional — fallback

Example: Canonical: passkey first, above the password

```html
<div class="atlas-stack" data-gap="2">
  <atlas-passkey-button>
    <button type="button" class="atlas-button atlas-passkey-button__action" data-variant="primary">Sign in with a passkey</button>
  </atlas-passkey-button>
  <p class="atlas-type-body-sm atlas-color-secondary">or sign in with your user ID and password</p>
</div>
```

## radio-group

Native fieldset of radios with custom paint. Native arrow-key roving.

Parts:

- `.atlas-radio-group` (fieldset) — root
- `.atlas-radio-group__legend` (legend) — legend
- `.atlas-radio-group__item` (label) — item
- `.atlas-radio-group__input` (input) — input
- `.atlas-radio-group__label` (span) — label

Example: Canonical

```html
<fieldset class="atlas-radio-group">
  <legend class="atlas-radio-group__legend">Plan</legend>
  <label class="atlas-radio-group__item"><input class="atlas-radio-group__input" type="radio" name="plan" value="a" checked><span class="atlas-radio-group__label">Basic</span></label>
  <label class="atlas-radio-group__item"><input class="atlas-radio-group__input" type="radio" name="plan" value="b"><span class="atlas-radio-group__label">Pro</span></label>
</fieldset>
```

## range-slider

One or two thumb slider on a custom track: arrow, Page and Home/End keys, minimum gap, ticks, vertical, form values from native range inputs.

Parts:

- `.atlas-range-slider` (div role=group) — root
- `.atlas-range-slider__header` (div), optional — header
- `.atlas-range-slider__label` (span) — label
- `.atlas-range-slider__output` (output), optional — output
- `.atlas-range-slider__control` (div) — control
- `.atlas-range-slider__input` (input type=range) — input
- `.atlas-range-slider__track` (span (added by JS)), optional — track
- `.atlas-range-slider__fill` (span (added by JS)), optional — fill
- `.atlas-range-slider__thumb` (span role=slider (added by JS)), optional — thumb
- `.atlas-range-slider__ticks` (div (added by JS)), optional — ticks
- `.atlas-range-slider__tick` (span (added by JS)), optional — tick

Example: Canonical

```html
<div class="atlas-range-slider" data-atlas-range-slider role="group" aria-labelledby="price-l" data-atlas-prefix="$" data-atlas-min-gap="100">
  <div class="atlas-range-slider__header">
    <span class="atlas-range-slider__label" id="price-l">Price range</span>
    <output class="atlas-range-slider__output" aria-live="off"></output>
  </div>
  <div class="atlas-range-slider__control">
    <input class="atlas-range-slider__input" type="range" name="min" min="0" max="1000" step="10" value="200" aria-label="Minimum price">
    <input class="atlas-range-slider__input" type="range" name="max" min="0" max="1000" step="10" value="800" aria-label="Maximum price">
  </div>
</div>
```

## rating

Star rating as a native radio group: arrow keys, form value, optional half stars, clearing, read only and a static display form.

Parts:

- `fieldset.atlas-field` (fieldset (or div role=radiogroup)) — group
- `.atlas-rating` (div) — root
- `.atlas-rating__item` (span) — item
- `.atlas-rating__input` (input type=radio) — input
- `.atlas-rating__label` (label) — label
- `.atlas-rating__glyph` (span aria-hidden) — glyph
- `.atlas-rating__fill` (span) — fill
- `.atlas-rating__solid` (span) — solid

Example: Canonical

```html
<fieldset class="atlas-field">
  <legend class="atlas-field__label">Quality</legend>
  <div class="atlas-rating" data-atlas-rating>
    <span class="atlas-rating__item">
      <input class="atlas-rating__input" type="radio" name="q" id="q-1" value="1">
      <label class="atlas-rating__label" for="q-1">
        <span class="atlas-rating__glyph" aria-hidden="true"><span class="atlas-rating__fill"><span class="atlas-rating__solid"></span></span></span>
        <span class="atlas-visually-hidden">1 star</span>
      </label>
    </span>
    <!-- repeat for values 2 to 5 -->
  </div>
</fieldset>
```

## search-field

Search form with glass icon, input and a clear button. Escape clears.

Parts:

- `.atlas-search-field` (form) — root
- `.atlas-search-field__icon` (svg), optional — icon
- `.atlas-search-field__input` (input) — input
- `.atlas-search-field__clear` (button), optional — clear

Example: Canonical

```html
<form class="atlas-search-field" role="search">
  <svg class="atlas-search-field__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke-width="2"/><path d="M20 20l-4-4" stroke-width="2" stroke-linecap="round"/></svg>
  <input class="atlas-search-field__input" type="search" name="q" aria-label="Search" placeholder="Search">
</form>
```

## segmented-control

Radio group painted as one joined control for choosing one option.

Parts:

- `.atlas-segmented` (fieldset) — root
- `.atlas-segmented__legend` (legend), optional — legend
- `.atlas-segmented__item` (label) — item
- `.atlas-segmented__input` (input) — input
- `.atlas-segmented__label` (span) — label

Example: Canonical

```html
<fieldset class="atlas-segmented">
  <legend class="atlas-sr-only">View</legend>
  <label class="atlas-segmented__item"><input class="atlas-segmented__input" type="radio" name="v" value="l" checked><span class="atlas-segmented__label">List</span></label>
  <label class="atlas-segmented__item"><input class="atlas-segmented__input" type="radio" name="v" value="g"><span class="atlas-segmented__label">Grid</span></label>
</fieldset>
```

## select

Native select with a CSS chevron. Where the browser supports it, the open list is a styled Atlas surface with a check on the chosen option; elsewhere the native list is used.

Parts:

- `.atlas-select-wrap` (div), optional — wrap
- `.atlas-select` (select) — root

Example: Canonical

```html
<div class="atlas-select-wrap">
  <select class="atlas-select" id="country" name="country">
    <option value="">Choose</option>
    <option>Egypt</option>
  </select>
</div>
```

## slider

Native range input with fill, output and a dual-thumb variant with numeric alternatives.

Parts:

- `.atlas-slider` (div) — root
- `.atlas-slider__label` (label) — label
- `.atlas-slider__output` (output), optional — output
- `.atlas-slider__input` (input) — input
- `.atlas-slider__rail` (span), optional — rail
- `.atlas-slider__number` (input), optional — number

Example: Canonical

```html
<div class="atlas-slider" data-atlas-unit="%">
  <div class="atlas-slider__header"><label class="atlas-slider__label" for="vol">Volume</label><output class="atlas-slider__output" for="vol">40%</output></div>
  <div class="atlas-slider__control"><input class="atlas-slider__input" id="vol" type="range" min="0" max="100" value="40"></div>
</div>
```

## split-button

A primary action joined to a menu button. The menu is the Atlas menu with its popover, roving focus and positioner. Optionally remembers the last choice.

Parts:

- `.atlas-split-button` (div role=group) — root
- `.atlas-split-button__action` (button) — action
- `.atlas-split-button__toggle` (button aria-haspopup=menu) — toggle
- `.atlas-menu` (div role=menu popover) — menu

Example: Canonical

```html
<div class="atlas-split-button" data-atlas-split-button role="group" aria-label="Save options" data-variant="primary">
  <button type="button" class="atlas-button atlas-split-button__action">Save</button>
  <button type="button" class="atlas-button atlas-split-button__toggle" aria-label="More save options"
          aria-haspopup="menu" aria-expanded="false" aria-controls="sb-menu" popovertarget="sb-menu">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-width="2"/></svg>
  </button>
  <div id="sb-menu" class="atlas-menu" role="menu" popover="auto" aria-label="Save options">
    <button type="button" class="atlas-menu__item" role="menuitem">Save and close</button>
    <button type="button" class="atlas-menu__item" role="menuitem">Save as draft</button>
  </div>
</div>
```

## switch

On/off setting that applies immediately. Native checkbox with role=switch.

Parts:

- `.atlas-switch` (label) — root
- `.atlas-switch__input` (input) — input
- `.atlas-switch__label` (span) — label
- `.atlas-switch__state` (span), optional — state

Example: Canonical

```html
<label class="atlas-switch">
  <input class="atlas-switch__input" type="checkbox" role="switch" name="notify">
  <span class="atlas-switch__label">Notifications</span>
</label>
```

## tag-input

Input that turns entries into removable chips. Add with Enter or comma, remove with Backspace, Delete or the button; duplicate, limit and suggestion rules.

Parts:

- `.atlas-tag-input` (div) — root
- `.atlas-tag-input__chips` (ul (built by JS)), optional — chips
- `.atlas-tag-input__chip` (li (built by JS)), optional — chip
- `.atlas-tag-input__remove` (button (built by JS)), optional — remove
- `.atlas-tag-input__input` (input) — input
- `.atlas-tag-input__suggestions` (ul role=listbox (built by JS)), optional — suggestions
- `.atlas-tag-input__option` (li role=option (built by JS)), optional — option

Example: Canonical

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="ti1">Recipients</label>
  <div class="atlas-tag-input" data-atlas-tag-input data-atlas-name="to" data-atlas-type="email"
       data-atlas-value="ana@example.com, bo@example.com">
    <input class="atlas-tag-input__input" id="ti1" type="text">
  </div>
  <p class="atlas-field__hint">Press Enter or comma after each address.</p>
</div>
```

## text-field

Single-line text input for text, email, tel and url.

Parts:

- `.atlas-text-field` (input) — root

Example: Canonical

```html
<input class="atlas-text-field" type="text" id="name" name="name" autocomplete="name">
```

## textarea

Multi-line text input with optional auto-grow and a threshold-announced counter.

Parts:

- `.atlas-textarea` (textarea) — root
- `.atlas-field__counter` (p), optional — counter

Example: Canonical

```html
<textarea class="atlas-textarea" id="msg" name="message" rows="4" maxlength="200"></textarea>
```

## time-picker

Time field in the text-field frame: native time input, or a listbox variant with a typed entry, 12 or 24 hour display, step, min and max.

Parts:

- `.atlas-time-picker` (div) — root
- `.atlas-time-picker__input` (input type=time (native) or text (listbox)) — input
- `.atlas-time-picker__toggle` (button (listbox, built by JS)), optional — toggle
- `.atlas-time-picker__list` (ul role=listbox (built by JS)), optional — list
- `.atlas-time-picker__option` (li role=option (built by JS)), optional — option

Example: Canonical (native)

```html
<div class="atlas-field">
  <label class="atlas-field__label" for="t1">Start time</label>
  <div class="atlas-time-picker" data-variant="native">
    <input class="atlas-time-picker__input" type="time" id="t1" name="start" value="09:30">
  </div>
</div>
```

## toggle-button

Button that holds an on/off state through aria-pressed. Label stays the same in both states.

Parts:

- `.atlas-toggle-button` (button) — root
- `.atlas-toggle-button__icon` (svg), optional — icon

Example: Canonical

```html
<button type="button" class="atlas-toggle-button" aria-pressed="false">Bold</button>
```

## transfer-list

Two multi-select listboxes with buttons that move items between them. Select with Space or click, move with Enter, Alt+Arrow or the buttons.

Parts:

- `.atlas-transfer-list` (div role=group) — root
- `.atlas-transfer-list__panel` (div) — panel
- `.atlas-transfer-list__header` (div), optional — header
- `.atlas-transfer-list__title` (span (names the list)), optional — title
- `.atlas-transfer-list__count` (span (built by JS)), optional — count
- `.atlas-transfer-list__list` (ul role=listbox data-atlas-list) — list
- `.atlas-transfer-list__option` (li role=option) — option
- `.atlas-transfer-list__actions` (div (built by JS)), optional — actions

Example: Canonical

```html
<div class="atlas-transfer-list" data-atlas-transfer-list role="group" aria-label="Assign roles" data-atlas-name="roles">
  <div class="atlas-transfer-list__panel">
    <div class="atlas-transfer-list__header"><span class="atlas-transfer-list__title" id="tl-a">Available</span></div>
    <ul class="atlas-transfer-list__list" role="listbox" aria-labelledby="tl-a" data-atlas-list>
      <li class="atlas-transfer-list__option" role="option" data-atlas-value="editor">Editor</li>
      <li class="atlas-transfer-list__option" role="option" data-atlas-value="reviewer">Reviewer</li>
    </ul>
  </div>
  <div class="atlas-transfer-list__panel">
    <div class="atlas-transfer-list__header"><span class="atlas-transfer-list__title" id="tl-c">Assigned</span></div>
    <ul class="atlas-transfer-list__list" role="listbox" aria-labelledby="tl-c" data-atlas-list>
      <li class="atlas-transfer-list__option" role="option" data-atlas-value="viewer">Viewer</li>
    </ul>
  </div>
</div>
```

## accordion

Stack of expandable sections on native <details>. Exclusive groups with the name attribute. Height animation where supported.

Parts:

- `.atlas-accordion` (div) — root
- `.atlas-accordion__item` (details) — item
- `.atlas-accordion__summary` (summary) — summary
- `.atlas-accordion__title` (span|h3), optional — title
- `.atlas-accordion__panel` (div) — panel

Example: Basic

```html
<div class="atlas-accordion">
  <details class="atlas-accordion__item" name="faq" open>
    <summary class="atlas-accordion__summary"><span class="atlas-accordion__title">How do I reset my password?</span></summary>
    <div class="atlas-accordion__panel"><p>Use the reset link on the sign-in page.</p></div>
  </details>
  <details class="atlas-accordion__item" name="faq">
    <summary class="atlas-accordion__summary"><span class="atlas-accordion__title">Where are my statements?</span></summary>
    <div class="atlas-accordion__panel"><p>Under Documents, grouped by month.</p></div>
  </details>
</div>
```

## alert

Inline message with a tone, icon and text. Static by default; add role only when it appears dynamically.

Parts:

- `.atlas-alert` (div) — root
- `.atlas-alert__icon` (svg) — icon
- `.atlas-alert__body` (div) — body
- `.atlas-alert__title` (p), optional — title
- `.atlas-alert__text` (p) — text
- `.atlas-alert__actions` (div), optional — actions
- `.atlas-alert__dismiss` (button), optional — dismiss

Example: Basic

```html
<div class="atlas-alert" data-tone="warning">
  <svg class="atlas-alert__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 18 17H2z"/><path d="M10 8v4M10 14.5v.01"/></svg>
  <div class="atlas-alert__body">
    <p class="atlas-alert__title">Payment method expires soon</p>
    <p class="atlas-alert__text">Update your card before 30 June to avoid interruption.</p>
    <div class="atlas-alert__actions"><a class="atlas-link" href="#billing">Update billing</a></div>
  </div>
  <button type="button" class="atlas-alert__dismiss" aria-label="Dismiss" data-atlas-dismiss><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10m0-10L5 15"/></svg></button>
</div>
```

## alert-dialog

Modal alertdialog for confirmations. Focus starts on the least destructive action; description is required.

Parts:

- `.atlas-alert-dialog` (dialog) — root
- `.atlas-alert-dialog__icon` (svg), optional — icon
- `.atlas-alert-dialog__title` (h2) — title
- `.atlas-alert-dialog__description` (p) — description
- `.atlas-alert-dialog__footer` (form) — footer

Example: Basic

```html
<button type="button" class="atlas-button" data-variant="danger" command="show-modal" commandfor="dlg-delete">Delete project</button>
<dialog id="dlg-delete" class="atlas-alert-dialog" role="alertdialog" data-tone="danger" aria-labelledby="dlg-delete-title" aria-describedby="dlg-delete-desc">
  <svg class="atlas-alert-dialog__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="m7.5 7.5 5 5m0-5-5 5"/></svg>
  <h2 id="dlg-delete-title" class="atlas-alert-dialog__title">Delete this project?</h2>
  <p id="dlg-delete-desc" class="atlas-alert-dialog__description">All files and comments are removed. This cannot be undone.</p>
  <form method="dialog" class="atlas-alert-dialog__footer">
    <button type="submit" class="atlas-button" data-variant="secondary" value="cancel" data-atlas-initial-focus>Keep project</button>
    <button type="submit" class="atlas-button" data-variant="danger" value="delete">Delete project</button>
  </form>
</dialog>
```

## banner

Persistent page-level notice across the width of a page or section. Optional dismiss. Not the banner landmark.

Parts:

- `.atlas-banner` (section) — root
- `.atlas-banner__icon` (svg), optional — icon
- `.atlas-banner__text` (p) — text
- `.atlas-banner__actions` (div), optional — actions
- `.atlas-banner__dismiss` (button), optional — dismiss

Example: Basic

```html
<section class="atlas-banner" data-tone="info" aria-label="Scheduled maintenance">
  <svg class="atlas-banner__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6.5v.01"/></svg>
  <p class="atlas-banner__text">Online banking is unavailable on Sunday 02:00 to 04:00 for maintenance.</p>
  <div class="atlas-banner__actions"><a class="atlas-link" href="#status">Status page</a></div>
  <button type="button" class="atlas-banner__dismiss" aria-label="Dismiss" data-atlas-dismiss><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10m0-10L5 15"/></svg></button>
</section>
```

## bottom-navigation

Bottom navigation bar of 3 to 5 top-level destinations for small screens: active state, badges, safe-area inset, optional hide on large screens.

Parts:

- `.atlas-bottom-nav` (nav) — root
- `.atlas-bottom-nav__list` (ul) — list
- `.atlas-bottom-nav__item` (a) — item
- `.atlas-bottom-nav__icon` (span) — icon
- `.atlas-bottom-nav__label` (span) — label
- `.atlas-bottom-nav__badge` (span), optional — badge

Example: Four destinations (contained preview)

```html
<div class="atlas-border atlas-radius-lg atlas-bg-canvas ds-stage" data-h="12">
  <nav class="atlas-bottom-nav" data-position="fixed" data-contain aria-label="Primary">
    <ul class="atlas-bottom-nav__list">
      <li><a class="atlas-bottom-nav__item" href="#bnv-home" aria-current="page"><span class="atlas-bottom-nav__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 9.5 10 4l6.5 5.5V16h-4v-4.5h-5V16h-4z"/></svg></span><span class="atlas-bottom-nav__label">Home</span></a></li>
      <li><a class="atlas-bottom-nav__item" href="#bnv-inbox"><span class="atlas-bottom-nav__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 11h4l1 2h4l1-2h4M3 11l2-6h10l2 6v5H3z"/></svg></span><span class="atlas-bottom-nav__label">Inbox</span></a></li>
      <li><a class="atlas-bottom-nav__item" href="#bnv-alerts"><span class="atlas-bottom-nav__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13zM8.5 17.5h3"/></svg></span><span class="atlas-bottom-nav__label">Alerts</span></a></li>
      <li><a class="atlas-bottom-nav__item" href="#bnv-profile"><span class="atlas-bottom-nav__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10" cy="7" r="3"/><path d="M4 16.5c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/></svg></span><span class="atlas-bottom-nav__label">Profile</span></a></li>
    </ul>
  </nav>
</div>
```

## bottom-sheet

Sheet that rises from the bottom in a native dialog: modal or non-modal, drag handle, optional snap heights, safe-area aware. Centred dialog from 48rem.

Parts:

- `.atlas-bottom-sheet` (dialog) — root
- `.atlas-bottom-sheet__handle` (button), optional — handle
- `.atlas-bottom-sheet__header` (div), optional — header
- `.atlas-bottom-sheet__title` (h2) — title
- `.atlas-bottom-sheet__close` (button), optional — close
- `.atlas-bottom-sheet__body` (div) — body
- `.atlas-bottom-sheet__footer` (div), optional — footer

Example: Modal

```html
<button type="button" class="atlas-button" command="show-modal" commandfor="bs-modal">Share options</button>
<dialog id="bs-modal" class="atlas-bottom-sheet" aria-labelledby="bs-modal-t" closedby="any">
  <span class="atlas-bottom-sheet__handle" aria-hidden="true"></span>
  <div class="atlas-bottom-sheet__header">
    <h2 class="atlas-bottom-sheet__title" id="bs-modal-t">Share this file</h2>
    <button type="button" class="atlas-bottom-sheet__close" aria-label="Close" data-atlas-close><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m5 5 10 10m0-10L5 15"/></svg></button>
  </div>
  <div class="atlas-bottom-sheet__body">
    <p>Anyone with the link can view the file.</p>
  </div>
  <div class="atlas-bottom-sheet__footer">
    <button type="button" class="atlas-button" data-variant="secondary" data-atlas-close>Cancel</button>
    <button type="button" class="atlas-button" data-variant="primary" data-atlas-close>Copy link</button>
  </div>
</dialog>
```

## breadcrumb

Location trail in a nav landmark. Last item is the current page. Separators are decorative CSS and mirror in RTL.

Parts:

- `.atlas-breadcrumb` (nav) — root
- `.atlas-breadcrumb__list` (ol) — list
- `.atlas-breadcrumb__item` (li) — item
- `.atlas-breadcrumb__link` (a) — link

Example: Basic

```html
<nav class="atlas-breadcrumb" aria-label="Breadcrumb">
  <ol class="atlas-breadcrumb__list" role="list">
    <li class="atlas-breadcrumb__item"><a class="atlas-breadcrumb__link" href="#home">Home</a></li>
    <li class="atlas-breadcrumb__item"><a class="atlas-breadcrumb__link" href="#accounts">Accounts</a></li>
    <li class="atlas-breadcrumb__item"><a class="atlas-breadcrumb__link" href="#current" aria-current="page">Savings</a></li>
  </ol>
</nav>
```

## command-palette

Command palette on native <dialog>: search input with listbox results, groups, filtering, empty state, optional Ctrl/Cmd+K hotkey, aria-activedescendant.

Parts:

- `.atlas-command-palette` (dialog) — root
- `.atlas-command-palette__search` (div) — search
- `.atlas-command-palette__icon` (svg), optional — search-icon
- `.atlas-command-palette__input` (input) — input
- `.atlas-command-palette__close` (button), optional — close
- `.atlas-command-palette__list` (div) — list
- `.atlas-command-palette__group` (div), optional — group
- `.atlas-command-palette__group-label` (div), optional — group-label
- `.atlas-command-palette__item` (div) — item
- `.atlas-command-palette__item-icon` (svg), optional — item-icon
- `.atlas-command-palette__text` (span), optional — text
- `.atlas-command-palette__label` (span), optional — label
- `.atlas-command-palette__description` (span), optional — description
- `.atlas-command-palette__shortcut` (span), optional — shortcut
- `.atlas-command-palette__empty` (div), optional — empty
- `.atlas-command-palette__footer` (div), optional — footer
- `.atlas-command-palette__hint` (span), optional — hint
- `.atlas-command-palette__status` (div), optional — status

Example: Basic with groups, icons, shortcuts and Ctrl/Cmd+K

```html
<button type="button" class="atlas-button" commandfor="cp-basic" command="show-modal">Open command palette</button>
<dialog id="cp-basic" class="atlas-command-palette" aria-label="Command palette" data-atlas-hotkey="mod+k" closedby="any">
  <div class="atlas-command-palette__search">
    <svg class="atlas-command-palette__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5.5"/><path d="m13.5 13.5 3.5 3.5"/></svg>
    <input type="text" class="atlas-command-palette__input" aria-label="Search commands" placeholder="Type a command or search">
    <button type="button" class="atlas-command-palette__close" data-atlas-close aria-label="Close"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 5 10 10M15 5 5 15"/></svg></button>
  </div>
  <div class="atlas-command-palette__list">
    <div role="group" class="atlas-command-palette__group">
      <div class="atlas-command-palette__group-label">Suggestions</div>
      <div role="option" id="cp-new" class="atlas-command-palette__item" data-atlas-value="cp-new" data-atlas-keywords="create add document"><svg class="atlas-command-palette__item-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h5l4 4v10H6zM11 3v4h4"/></svg><span class="atlas-command-palette__text"><span class="atlas-command-palette__label">New file</span></span><span class="atlas-command-palette__shortcut atlas-kbd-group" data-atlas-combo="mod+n">Ctrl+N</span></div>
      <div role="option" id="cp-theme" class="atlas-command-palette__item" data-atlas-value="cp-theme" data-atlas-keywords="theme appearance"><svg class="atlas-command-palette__item-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15.5 12A6 6 0 0 1 8 4.5 6.5 6.5 0 1 0 15.5 12z"/></svg><span class="atlas-command-palette__text"><span class="atlas-command-palette__label">Toggle dark mode</span></span></div>
    </div>
    <div role="group" class="atlas-command-palette__group">
      <div class="atlas-command-palette__group-label">Go to</div>
      <div role="option" id="cp-inbox" class="atlas-command-palette__item" data-atlas-value="cp-inbox" data-atlas-keywords="mail messages"><svg class="atlas-command-palette__item-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 11h4l1 2h4l1-2h4M3 11l2-6h10l2 6v5H3z"/></svg><span class="atlas-command-palette__text"><span class="atlas-command-palette__label">Inbox</span></span></div>
    </div>
  </div>
  <div class="atlas-command-palette__empty" hidden>No results for <span data-atlas-query></span></div>
</dialog>
```

## context-menu

Menu opened at the pointer by right-click, at the focused element by Shift+F10 or the Menu key, and by long press on touch. Reuses the menu surface.

Parts:

- `.atlas-context-region` (div) — region
- `.atlas-context-menu` (div) — menu
- `.atlas-menu__item` (button) — item
- `.atlas-menu__separator` (div), optional — separator
- `.atlas-context-menu__hint` (p), optional — hint

Example: Basic: right-click, Shift+F10 or long press

```html
<div class="atlas-context-region" tabindex="0" role="group" aria-label="Canvas. Right-click or press Shift+F10 for actions" data-atlas-context-menu="cm-basic">
  Right-click here, focus it and press Shift+F10, or long press on a touch screen.
</div>
<div id="cm-basic" class="atlas-menu atlas-context-menu" role="menu" popover="auto" aria-label="Canvas actions">
  <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="cut"><span class="atlas-menu__label">Cut</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+x">Ctrl+X</span></button>
  <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="copy"><span class="atlas-menu__label">Copy</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+c">Ctrl+C</span></button>
  <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="paste"><span class="atlas-menu__label">Paste</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+v">Ctrl+V</span></button>
  <div class="atlas-menu__separator" role="separator"></div>
  <button type="button" class="atlas-menu__item" role="menuitem" data-variant="danger" data-atlas-value="delete"><span class="atlas-menu__label">Delete</span></button>
</div>
```

## dialog

Modal dialog on native <dialog>: focus trap, Esc, scroll lock, focus returns to the opener.

Parts:

- `.atlas-dialog` (dialog) — root
- `.atlas-dialog__header` (div), optional — header
- `.atlas-dialog__title` (h2) — title
- `.atlas-dialog__close` (button), optional — close
- `.atlas-dialog__body` (div) — body
- `.atlas-dialog__footer` (form), optional — footer

Example: Basic

```html
<button type="button" class="atlas-button" command="show-modal" commandfor="dlg-profile">Edit profile</button>
<dialog id="dlg-profile" class="atlas-dialog" aria-labelledby="dlg-profile-title" aria-describedby="dlg-profile-desc">
  <div class="atlas-dialog__header">
    <h2 id="dlg-profile-title" class="atlas-dialog__title">Edit profile</h2>
    <button type="button" class="atlas-dialog__close" aria-label="Close" command="close" commandfor="dlg-profile" data-atlas-close><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10m0-10L5 15"/></svg></button>
  </div>
  <div class="atlas-dialog__body">
    <p id="dlg-profile-desc">Changes apply to your public profile.</p>
  </div>
  <form method="dialog" class="atlas-dialog__footer">
    <button type="submit" class="atlas-button" data-variant="secondary" value="cancel">Cancel</button>
    <button type="submit" class="atlas-button" data-variant="primary" value="save">Save</button>
  </form>
</dialog>
```

## disclosure

Single show/hide control: <details> or a button with aria-expanded controlling a region.

Parts:

- `.atlas-disclosure` (details|div) — root
- `.atlas-disclosure__summary` (summary), optional — summary
- `.atlas-disclosure__trigger` (button), optional — trigger
- `.atlas-disclosure__content` (div) — content

Example: Basic

```html
<details class="atlas-disclosure">
  <summary class="atlas-disclosure__summary">Advanced options</summary>
  <div class="atlas-disclosure__content"><p>Extra settings appear here.</p></div>
</details>
```

## drawer

Side or bottom panel. Modal variant is a <dialog>; non-modal variant is a popover and is not a dialog.

Parts:

- `.atlas-drawer` (dialog|aside) — root
- `.atlas-drawer__header` (div), optional — header
- `.atlas-drawer__title` (h2) — title
- `.atlas-drawer__close` (button), optional — close
- `.atlas-drawer__body` (div) — body
- `.atlas-drawer__footer` (div), optional — footer

Example: Basic

```html
<button type="button" class="atlas-button" command="show-modal" commandfor="drw-filters">Filters</button>
<dialog id="drw-filters" class="atlas-drawer" data-side="end" aria-labelledby="drw-filters-title" closedby="any">
  <div class="atlas-drawer__header">
    <h2 id="drw-filters-title" class="atlas-drawer__title">Filters</h2>
    <button type="button" class="atlas-drawer__close" aria-label="Close" data-atlas-close><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m5 5 10 10m0-10L5 15"/></svg></button>
  </div>
  <div class="atlas-drawer__body"><p>Filter controls go here.</p></div>
  <div class="atlas-drawer__footer">
    <button type="button" class="atlas-button" data-variant="primary" data-atlas-close>Apply</button>
  </div>
</dialog>
```

## hover-card

Rich preview popover on hover and keyboard focus with delays. Dismiss with Escape, hoverable, never traps focus. The trigger link is the alternative.

Parts:

- `[data-atlas-hover-card]` (a) — trigger
- `.atlas-hover-card` (div) — root
- `.atlas-hover-card__header` (div), optional — header
- `.atlas-hover-card__title` (p), optional — title
- `.atlas-hover-card__subtitle` (p), optional — subtitle
- `.atlas-hover-card__body` (p), optional — body
- `.atlas-hover-card__meta` (ul), optional — meta
- `.atlas-hover-card__footer` (div), optional — footer

Example: Basic

```html
<p>Maintained by <a href="#hc-ada-page" data-atlas-hover-card="hc-ada">Ada Lovelace</a> since 2019.</p>
<div id="hc-ada" class="atlas-hover-card" popover="manual">
  <div class="atlas-hover-card__header">
    <span class="atlas-avatar" data-size="lg"><span class="atlas-avatar__initials" aria-hidden="true">AL</span></span>
    <div>
      <p class="atlas-hover-card__title">Ada Lovelace</p>
      <p class="atlas-hover-card__subtitle">@ada, Engineering</p>
    </div>
  </div>
  <p class="atlas-hover-card__body">Writes the analytical engine documentation and reviews every release.</p>
  <ul class="atlas-hover-card__meta"><li>1,204 followers</li><li>Joined 2019</li></ul>
</div>
```

## lightbox

Full-screen image viewer in a native dialog: previous and next, zoom, caption, arrow keys, preloading, focus returns to the thumbnail.

Parts:

- `.atlas-lightbox-gallery` (ul), optional — gallery
- `.atlas-lightbox__thumb` (a) — thumb
- `.atlas-lightbox` (dialog) — root
- `.atlas-lightbox__bar` (div) — bar
- `.atlas-lightbox__counter` (span), optional — counter
- `.atlas-lightbox__tools` (div), optional — tools
- `.atlas-lightbox__button` (button) — button
- `.atlas-lightbox__zoom-level` (span), optional — zoom-level
- `.atlas-lightbox__figure` (figure) — figure
- `.atlas-lightbox__stage` (div) — stage
- `.atlas-lightbox__image` (img) — image
- `.atlas-lightbox__nav` (button), optional — nav
- `.atlas-lightbox__caption` (figcaption), optional — caption

Example: Gallery

```html
<ul class="atlas-lightbox-gallery">
  <li><a class="atlas-lightbox__thumb" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%201%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%231f5f4a%22%2F%3E%3Ccircle%20cx%3D%22420%22%20cy%3D%22290%22%20r%3D%22120%22%20fill%3D%22%23d9b04c%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%201%3C%2Ftext%3E%3C%2Fsvg%3E" data-atlas-lightbox="lb-main" data-atlas-caption="Green hills at dawn"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%201%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%231f5f4a%22%2F%3E%3Ccircle%20cx%3D%22420%22%20cy%3D%22290%22%20r%3D%22120%22%20fill%3D%22%23d9b04c%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%201%3C%2Ftext%3E%3C%2Fsvg%3E" alt="Green hills at dawn" loading="lazy"></a></li>
  <li><a class="atlas-lightbox__thumb" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%202%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%232b4a7a%22%2F%3E%3Ccircle%20cx%3D%22540%22%20cy%3D%22320%22%20r%3D%22120%22%20fill%3D%22%23f0c38e%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%202%3C%2Ftext%3E%3C%2Fsvg%3E" data-atlas-lightbox="lb-main" data-atlas-caption="Blue valley"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%202%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%232b4a7a%22%2F%3E%3Ccircle%20cx%3D%22540%22%20cy%3D%22320%22%20r%3D%22120%22%20fill%3D%22%23f0c38e%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%202%3C%2Ftext%3E%3C%2Fsvg%3E" alt="Blue valley" loading="lazy"></a></li>
  <li><a class="atlas-lightbox__thumb" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%203%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%236a3b5e%22%2F%3E%3Ccircle%20cx%3D%22660%22%20cy%3D%22350%22%20r%3D%22120%22%20fill%3D%22%23e8d27a%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%203%3C%2Ftext%3E%3C%2Fsvg%3E" data-atlas-lightbox="lb-main" data-atlas-caption="Plum dusk"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%203%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%236a3b5e%22%2F%3E%3Ccircle%20cx%3D%22660%22%20cy%3D%22350%22%20r%3D%22120%22%20fill%3D%22%23e8d27a%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%203%3C%2Ftext%3E%3C%2Fsvg%3E" alt="Plum dusk" loading="lazy"></a></li>
  <li><a class="atlas-lightbox__thumb" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%204%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%233b5b3e%22%2F%3E%3Ccircle%20cx%3D%22780%22%20cy%3D%22380%22%20r%3D%22120%22%20fill%3D%22%23b7d6e8%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%204%3C%2Ftext%3E%3C%2Fsvg%3E" data-atlas-lightbox="lb-main" data-atlas-caption="Pine shade"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201200%20800%22%20width%3D%221200%22%20height%3D%22800%22%3E%3Ctitle%3ESample%204%3C%2Ftitle%3E%3Crect%20width%3D%221200%22%20height%3D%22800%22%20fill%3D%22%233b5b3e%22%2F%3E%3Ccircle%20cx%3D%22780%22%20cy%3D%22380%22%20r%3D%22120%22%20fill%3D%22%23b7d6e8%22%2F%3E%3Cpath%20d%3D%22M0%20800V560c200-120%20360-40%20560-120s440-140%20640-40v400z%22%20fill%3D%22%2300000055%22%2F%3E%3Cpath%20d%3D%22M0%20800V660c240-80%20420%2020%20620-40s380-80%20580-10v190z%22%20fill%3D%22%2300000066%22%2F%3E%3Ctext%20x%3D%2260%22%20y%3D%22110%22%20font-family%3D%22sans-serif%22%20font-size%3D%2264%22%20fill%3D%22%23fff%22%3ESample%20image%204%3C%2Ftext%3E%3C%2Fsvg%3E" alt="Pine shade" loading="lazy"></a></li>
</ul>
<dialog id="lb-main" class="atlas-lightbox" aria-label="Image viewer">
  <div class="atlas-lightbox__bar">
    <span class="atlas-lightbox__counter"></span>
    <div class="atlas-lightbox__tools">
      <button type="button" class="atlas-lightbox__button" data-atlas-lightbox-action="zoom-out" aria-label="Zoom out"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10h12"/></svg></button>
      <span class="atlas-lightbox__zoom-level" aria-hidden="true">100%</span>
      <button type="button" class="atlas-lightbox__button" data-atlas-lightbox-action="zoom-in" aria-label="Zoom in"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10h12M10 4v12"/></svg></button>
      <button type="button" class="atlas-lightbox__button" data-atlas-lightbox-action="zoom-reset" aria-label="Reset zoom"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 5h10v10H5z"/></svg></button>
      <button type="button" class="atlas-lightbox__button" data-atlas-close aria-label="Close"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 5 10 10M15 5 5 15"/></svg></button>
    </div>
  </div>
  <figure class="atlas-lightbox__figure">
    <div class="atlas-lightbox__stage"><img class="atlas-lightbox__image" alt=""></div>
    <button type="button" class="atlas-lightbox__button atlas-lightbox__nav" data-dir="prev" data-atlas-lightbox-action="prev" aria-label="Previous image"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m12 4-6 6 6 6"/></svg></button>
    <button type="button" class="atlas-lightbox__button atlas-lightbox__nav" data-dir="next" data-atlas-lightbox-action="next" aria-label="Next image"><svg viewBox="0 0 20 20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m8 4 6 6-6 6"/></svg></button>
    <figcaption class="atlas-lightbox__caption"></figcaption>
  </figure>
</dialog>
```

## link

Text link with a retained underline, hover and visited options, subtle and inverse variants, external-link icon with hidden text.

Parts:

- `.atlas-link` (a) — root
- `.atlas-link__icon` (svg), optional — icon

Example: Basic

```html
<p>Read the <a class="atlas-link" href="#terms">terms of service</a> or visit the
<a class="atlas-link" href="https://example.com" target="_blank" rel="noopener">partner site<svg class="atlas-link__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5H5v10h10v-3M11 5h4v4M15 5l-6 6"/></svg><span class="atlas-sr-only"> (opens in a new tab)</span></a>.</p>
```

## menu

Action menu (menu button) on popover with roving focus, typeahead, submenus and RTL-aware arrows. Not for site navigation.

Parts:

- `[aria-haspopup=menu]` (button) — trigger
- `.atlas-menu` (div) — root
- `.atlas-menu__item` (button) — item
- `.atlas-menu__separator` (div), optional — separator
- `.atlas-menu__group-label` (div), optional — group-label
- `.atlas-menu__check` (span), optional — check

Example: Basic

```html
<button type="button" id="mnu-trigger" class="atlas-button" aria-haspopup="menu" aria-expanded="false" aria-controls="mnu-actions" popovertarget="mnu-actions">Actions</button>
<div id="mnu-actions" class="atlas-menu" role="menu" popover="auto" aria-labelledby="mnu-trigger">
  <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="rename">Rename</button>
  <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="duplicate">Duplicate</button>
  <button type="button" class="atlas-menu__item" role="menuitemcheckbox" aria-checked="true" data-atlas-value="pin"><span class="atlas-menu__check"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3.2L15 6.8"/></svg></span><span class="atlas-menu__label">Pinned</span></button>
  <button type="button" class="atlas-menu__item" role="menuitem" aria-disabled="true">Archive</button>
  <div class="atlas-menu__separator" role="separator"></div>
  <button type="button" class="atlas-menu__item" role="menuitem" data-variant="danger" data-atlas-value="delete">Delete</button>
</div>
```

## menubar

Horizontal bar of menu triggers (File, Edit, View) with roving tabindex, arrows between triggers, submenus, typeahead and RTL-aware keys.

Parts:

- `.atlas-menubar` (div) — root
- `.atlas-menubar__item` (button) — item
- `.atlas-menu` (div), optional — menu
- `.atlas-menubar__separator` (div), optional — separator
- `.atlas-menubar__spacer` (div), optional — spacer

Example: Basic

```html
<div class="atlas-menubar" role="menubar" aria-label="Application">
  <div role="none">
    <button type="button" id="mbr-file-t" class="atlas-menubar__item" role="menuitem" aria-haspopup="menu" aria-expanded="false" aria-controls="mbr-file" popovertarget="mbr-file">File</button>
    <div id="mbr-file" class="atlas-menu" role="menu" popover="auto" aria-labelledby="mbr-file-t">
      <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="new"><span class="atlas-menu__label">New</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+n">Ctrl+N</span></button>
      <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="open"><span class="atlas-menu__label">Open</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+o">Ctrl+O</span></button>
      <div class="atlas-menu__separator" role="separator"></div>
      <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="quit"><span class="atlas-menu__label">Quit</span></button>
    </div>
  </div>
  <div role="none">
    <button type="button" id="mbr-edit-t" class="atlas-menubar__item" role="menuitem" aria-haspopup="menu" aria-expanded="false" aria-controls="mbr-edit" popovertarget="mbr-edit">Edit</button>
    <div id="mbr-edit" class="atlas-menu" role="menu" popover="auto" aria-labelledby="mbr-edit-t">
      <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="undo"><span class="atlas-menu__label">Undo</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+z">Ctrl+Z</span></button>
      <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="redo"><span class="atlas-menu__label">Redo</span><span class="atlas-kbd-group atlas-menu__shortcut" data-atlas-combo="mod+shift+z">Ctrl+Shift+Z</span></button>
    </div>
  </div>
  <button type="button" class="atlas-menubar__item" role="menuitem" data-atlas-value="help">Help</button>
</div>
```

## meter

Scalar measurement in a known range on native meter, with low, high and optimum tones from status tokens, a text value and a status word. Not task progress.

Parts:

- `.atlas-meter` (div) — root
- `.atlas-meter__header` (div) — header
- `.atlas-meter__label` (label for the meter) — label
- `.atlas-meter__value` (span) — value
- `.atlas-meter__bar` (meter (or div role=meter)) — bar
- `.atlas-meter__status` (span), optional — status

Example: Canonical

```html
<div class="atlas-meter" data-atlas-meter>
  <div class="atlas-meter__header">
    <label class="atlas-meter__label" for="disk">Disk use</label>
    <span class="atlas-meter__value">72%</span>
  </div>
  <meter class="atlas-meter__bar" id="disk" min="0" max="100" low="50" high="80" optimum="20" value="72">72%</meter>
  <span class="atlas-meter__status">Fair</span>
</div>
```

## navbar

Site header with links, per-item disclosure submenus, a megamenu panel and a mobile drawer with nested groups. Disclosure navigation, never ARIA menu roles.

Parts:

- `.atlas-navbar` (header) — root
- `.atlas-navbar__inner` (div) — inner
- `.atlas-navbar__brand` (a), optional — brand
- `.atlas-navbar__toggle` (button), optional — toggle
- `.atlas-navbar__nav` (nav) — nav
- `.atlas-navbar__link` (a|button) — link
- `.atlas-navbar__submenu` (ul), optional — submenu
- `.atlas-navbar__actions` (div), optional — actions
- `.atlas-navbar__megamenu` (div), optional — megamenu
- `.atlas-navbar__megamenu-grid` (div), optional — megamenu-grid
- `.atlas-navbar__megamenu-heading` (p), optional — megamenu-heading
- `.atlas-navbar__megamenu-list` (ul), optional — megamenu-list
- `.atlas-navbar__megamenu-item` (li), optional — megamenu-item
- `.atlas-navbar__megamenu-title` (a), optional — megamenu-title
- `.atlas-navbar__megamenu-desc` (p), optional — megamenu-desc
- `.atlas-navbar__megamenu-footer` (div), optional — megamenu-footer
- `.atlas-navbar__megamenu-all` (a), optional — megamenu-all
- `.atlas-navbar__drawer` (div), optional — drawer
- `.atlas-navbar__drawer-list` (ul), optional — drawer-list
- `.atlas-navbar__drawer-link` (a), optional — drawer-link
- `.atlas-navbar__drawer-trigger` (button), optional — drawer-trigger
- `.atlas-navbar__drawer-sub` (ul), optional — drawer-sub
- `.atlas-navbar__drawer-sublabel` (li), optional — drawer-sublabel
- `.atlas-navbar__drawer-sublink` (a), optional — drawer-sublink

Example: Basic

```html
<header class="atlas-navbar" data-sticky>
  <div class="atlas-navbar__inner">
    <a class="atlas-navbar__brand" href="#home">Atlas</a>
    <button type="button" class="atlas-navbar__toggle" aria-expanded="false" aria-controls="nav-main" aria-label="Menu"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14"/></svg></button>
    <nav id="nav-main" class="atlas-navbar__nav" aria-label="Main">
      <ul class="atlas-navbar__list" role="list">
        <li class="atlas-navbar__item"><a class="atlas-navbar__link" href="#home" aria-current="page">Home</a></li>
        <li class="atlas-navbar__item">
          <button type="button" class="atlas-navbar__link" aria-expanded="false" aria-controls="nav-products">Products</button>
          <ul id="nav-products" class="atlas-navbar__submenu" role="list" hidden>
            <li><a class="atlas-navbar__link" href="#cards">Cards</a></li>
            <li><a class="atlas-navbar__link" href="#loans">Loans</a></li>
          </ul>
        </li>
        <li class="atlas-navbar__item"><a class="atlas-navbar__link" href="#support">Support</a></li>
      </ul>
    </nav>
    <div class="atlas-navbar__actions" data-slot="help"><a class="atlas-navbar__link" href="#help">Help</a></div>
  </div>
</header>
```

## navigation-rail

Vertical rail of 3 to 7 destinations: icon with a short label, active indicator, badges. Expands to a full side navigation; icon-only variant gets tooltips.

Parts:

- `.atlas-nav-rail` (nav) — root
- `.atlas-nav-rail__toggle` (button), optional — toggle
- `.atlas-nav-rail__heading` (p), optional — heading
- `.atlas-nav-rail__list` (ul) — list
- `.atlas-nav-rail__item` (a) — item
- `.atlas-nav-rail__icon` (span) — icon
- `.atlas-nav-rail__label` (span) — label
- `.atlas-nav-rail__badge` (span), optional — badge

Example: Basic with badges

```html
<div class="atlas-border atlas-radius-lg atlas-bg-canvas ds-stage" data-h="22" data-row>
  <nav class="atlas-nav-rail" aria-label="Primary">
    <ul class="atlas-nav-rail__list">
      <li><a class="atlas-nav-rail__item" href="#nrb-home" aria-current="page"><span class="atlas-nav-rail__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 9.5 10 4l6.5 5.5V16h-4v-4.5h-5V16h-4z"/></svg></span><span class="atlas-nav-rail__label">Home</span></a></li>
      <li><a class="atlas-nav-rail__item" href="#nrb-inbox"><span class="atlas-nav-rail__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 11h4l1 2h4l1-2h4M3 11l2-6h10l2 6v5H3z"/></svg><span class="atlas-nav-rail__badge">12<span class="atlas-visually-hidden"> unread</span></span></span><span class="atlas-nav-rail__label">Inbox</span></a></li>
      <li><a class="atlas-nav-rail__item" href="#nrb-reports"><span class="atlas-nav-rail__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 16V9M10 16V4M16 16v-5"/></svg><span class="atlas-nav-rail__badge" data-shape="dot"><span class="atlas-visually-hidden">New activity</span></span></span><span class="atlas-nav-rail__label">Reports</span></a></li>
      <li><a class="atlas-nav-rail__item" href="#nrb-settings"><span class="atlas-nav-rail__icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h7M15 6h1M4 14h1M9 14h7"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="14" r="2"/></svg></span><span class="atlas-nav-rail__label">Settings</span></a></li>
    </ul>
  </nav>
  <div class="ds-pad">Page content</div>
</div>
```

## pagination

Page navigation of links or buttons with aria-current on the current page. Optional client-side paging with announcement.

Parts:

- `.atlas-pagination` (nav) — root
- `.atlas-pagination__list` (ul) — list
- `.atlas-pagination__link` (a|button) — link
- `.atlas-pagination__ellipsis` (span), optional — ellipsis

Example: Basic

```html
<nav class="atlas-pagination" aria-label="Pagination" data-atlas-total="8">
  <ul class="atlas-pagination__list" role="list">
    <li><a class="atlas-pagination__link" href="#p1" aria-label="Previous page"><svg class="atlas-flip-rtl" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-5 5 5 5"/></svg></a></li>
    <li><a class="atlas-pagination__link" href="#p1" aria-label="Page 1">1</a></li>
    <li><a class="atlas-pagination__link" href="#p2" aria-label="Page 2" aria-current="page">2</a></li>
    <li><a class="atlas-pagination__link" href="#p3" aria-label="Page 3">3</a></li>
    <li><span class="atlas-pagination__ellipsis" aria-hidden="true">...</span></li>
    <li><a class="atlas-pagination__link" href="#p8" aria-label="Page 8">8</a></li>
    <li><a class="atlas-pagination__link" href="#p3" aria-label="Next page"><svg class="atlas-flip-rtl" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg></a></li>
  </ul>
</nav>
```

## popover

Anchored panel on native popover: Esc and light dismiss for free, JS positioner with flip and RTL.

Parts:

- `[popovertarget]` (button) — trigger
- `.atlas-popover` (div) — root
- `.atlas-popover__title` (h2), optional — title
- `.atlas-popover__body` (div), optional — body

Example: Basic

```html
<button type="button" class="atlas-button" popovertarget="pop-help" aria-expanded="false">Help</button>
<div id="pop-help" class="atlas-popover" popover="auto" data-atlas-placement="block-end" data-atlas-align="start">
  <h2 class="atlas-popover__title">Need a hand?</h2>
  <div class="atlas-popover__body">
    <p>Contact support from your account page.</p>
    <p><a class="atlas-link" href="#help">Open help centre</a></p>
  </div>
</div>
```

## progress

Progress bar: native <progress> when determinate, role=progressbar div when indeterminate. Text label and value included.

Parts:

- `.atlas-progress` (div) — root
- `.atlas-progress__header` (div), optional — header
- `.atlas-progress__label` (span) — label
- `.atlas-progress__value` (span), optional — value
- `.atlas-progress__bar` (progress|div) — bar
- `.atlas-progress__fill` (span), optional — fill

Example: Basic

```html
<div class="atlas-progress">
  <div class="atlas-progress__header"><span id="prg-label" class="atlas-progress__label">Uploading report.pdf</span><span class="atlas-progress__value">40%</span></div>
  <progress class="atlas-progress__bar" max="100" value="40" aria-labelledby="prg-label"></progress>
</div>
```

## progress-circle

Circular progress with the value in the centre: determinate or indeterminate, three sizes, tones and chart colours. Static under reduced motion.

Parts:

- `.atlas-progress-circle` (div role=progressbar) — root
- `.atlas-progress-circle__svg` (svg aria-hidden) — svg
- `.atlas-progress-circle__track` (circle) — track
- `.atlas-progress-circle__fill` (circle pathLength=100) — fill
- `.atlas-progress-circle__label` (span), optional — label

Example: Canonical

```html
<div class="atlas-progress-circle" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="65" style="--atlas-progress-value:65" data-size="md" data-atlas-progress-circle>
  <svg class="atlas-progress-circle__svg" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
    <circle class="atlas-progress-circle__track" cx="18" cy="18" r="16"/>
    <circle class="atlas-progress-circle__fill" cx="18" cy="18" r="16" pathLength="100"/>
  </svg>
  <span class="atlas-progress-circle__label">65%</span>
</div>
```

## sidenav

Vertical navigation of links with collapsible groups and an optional icon rail. Collapse state is exposed through an event.

Parts:

- `.atlas-sidenav` (nav) — root
- `.atlas-sidenav__list` (ul) — list
- `.atlas-sidenav__link` (a) — link
- `.atlas-sidenav__group-toggle` (button), optional — group-toggle
- `.atlas-sidenav__icon` (svg), optional — icon
- `.atlas-sidenav__label` (span) — label
- `.atlas-sidenav__collapse` (button), optional — collapse

Example: Basic

```html
<nav class="atlas-sidenav" aria-label="Section">
  <ul class="atlas-sidenav__list" role="list">
    <li><a class="atlas-sidenav__link" href="#overview" aria-current="page"><svg class="atlas-sidenav__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 7-6 7 6v8H3z"/></svg><span class="atlas-sidenav__label">Overview</span></a></li>
    <li>
      <button type="button" class="atlas-sidenav__group-toggle" aria-expanded="false" aria-controls="sn-reports"><span class="atlas-sidenav__label">Reports</span></button>
      <ul id="sn-reports" class="atlas-sidenav__list" role="list" hidden>
        <li><a class="atlas-sidenav__link" href="#monthly"><span class="atlas-sidenav__label">Monthly</span></a></li>
        <li><a class="atlas-sidenav__link" href="#annual"><span class="atlas-sidenav__label">Annual</span></a></li>
      </ul>
    </li>
  </ul>
</nav>
```

## skeleton

Placeholder blocks that hold layout while content loads. Container is aria-busy; blocks are hidden from AT; no shimmer under reduced motion.

Parts:

- `.atlas-skeleton` (div) — root
- `.atlas-skeleton__block` (span) — block

Example: Basic

```html
<div class="atlas-skeleton" aria-busy="true">
  <span class="atlas-skeleton__block" data-shape="circle" aria-hidden="true"></span>
  <span class="atlas-skeleton__block" data-width="most" aria-hidden="true"></span>
  <span class="atlas-skeleton__block" data-width="half" aria-hidden="true"></span>
</div>
```

## skip-link

First element on the page; hidden until focused, then jumps past repeated navigation to the main content.

Parts:

- `.atlas-skip-link` (a) — root

Example: Basic: click the first sentence, then press Tab

```html
<p class="atlas-type-body-sm atlas-color-secondary">Click this sentence, then press Tab. The skip link appears at the top; press Enter and focus jumps past the navigation to the content.</p>
<a class="atlas-skip-link" href="#sl-main">Skip to main content</a>
<div class="atlas-cluster" data-gap="4" data-justify="between">
  <span class="atlas-type-h6">Northwind Bank</span>
  <nav class="atlas-cluster" data-gap="4" aria-label="Example navigation">
    <a class="atlas-link" href="#sl-accounts">Accounts</a>
    <a class="atlas-link" href="#sl-payments">Payments</a>
    <a class="atlas-link" href="#sl-cards">Cards</a>
    <a class="atlas-link" href="#sl-help">Help</a>
  </nav>
</div>
<div id="sl-main" tabindex="-1" class="atlas-stack" data-gap="2">
  <h2 class="atlas-type-h5">Main content</h2>
  <p>On a real page this is <code>&lt;main id="main" tabindex="-1"&gt;</code> and the skip link is the first element in <code>&lt;body&gt;</code>.</p>
</div>
```

## spinner

Loading indicator with visually hidden text. Becomes a static pulse under reduced motion.

Parts:

- `.atlas-spinner` (span) — root

Example: Basic

```html
<span class="atlas-spinner" role="status"><span class="atlas-sr-only">Loading results</span></span>
```

## stepper

Wizard progress as an ordered list. State uses marker shape and text, not colour alone. Horizontal or vertical.

Parts:

- `.atlas-stepper` (ol) — root
- `.atlas-stepper__step` (li) — step
- `.atlas-stepper__link` (a|div) — link
- `.atlas-stepper__marker` (span) — marker
- `.atlas-stepper__label` (span) — label
- `.atlas-stepper__hint` (span), optional — hint

Example: Basic

```html
<ol class="atlas-stepper" aria-label="Application progress">
  <li class="atlas-stepper__step" data-state="complete"><a class="atlas-stepper__link" href="#s1"><span class="atlas-stepper__marker" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3.2L15 6.8"/></svg></span><span class="atlas-stepper__label">Details<span class="atlas-sr-only"> (completed)</span></span></a></li>
  <li class="atlas-stepper__step" data-state="current" aria-current="step"><span class="atlas-stepper__link"><span class="atlas-stepper__marker" aria-hidden="true">2</span><span class="atlas-stepper__label">Documents<span class="atlas-sr-only"> (current step)</span></span></span></li>
  <li class="atlas-stepper__step" data-state="upcoming"><span class="atlas-stepper__link"><span class="atlas-stepper__marker" aria-hidden="true">3</span><span class="atlas-stepper__label">Review<span class="atlas-sr-only"> (not started)</span></span></span></li>
</ol>
```

## tabs

Tabs (APG): roving focus, automatic or manual activation, RTL-aware arrows, vertical orientation, one panel at a time.

Parts:

- `.atlas-tabs` (div) — root
- `.atlas-tabs__list` (div) — list
- `.atlas-tabs__tab` (button) — tab
- `.atlas-tabs__panel` (div) — panel

Example: Basic

```html
<div class="atlas-tabs">
  <div class="atlas-tabs__list" role="tablist" aria-label="Account sections">
    <button type="button" class="atlas-tabs__tab" role="tab" id="tab-a" aria-selected="true" aria-controls="panel-a">Overview</button>
    <button type="button" class="atlas-tabs__tab" role="tab" id="tab-b" aria-selected="false" aria-controls="panel-b" tabindex="-1">Activity</button>
    <button type="button" class="atlas-tabs__tab" role="tab" id="tab-c" aria-selected="false" aria-controls="panel-c" tabindex="-1">Settings</button>
  </div>
  <div class="atlas-tabs__panel" role="tabpanel" id="panel-a" aria-labelledby="tab-a" tabindex="0"><p>Overview content.</p></div>
  <div class="atlas-tabs__panel" role="tabpanel" id="panel-b" aria-labelledby="tab-b" tabindex="0" hidden><p>Activity content.</p></div>
  <div class="atlas-tabs__panel" role="tabpanel" id="panel-c" aria-labelledby="tab-c" tabindex="0" hidden><p>Settings content.</p></div>
</div>
```

## toast

Transient status message. Announced via live regions, pauses on hover and focus, never under 6 s, never hides focus.

Parts:

- `.atlas-toast-region` (section) — region
- `.atlas-toast` (div) — toast
- `.atlas-toast__icon` (svg) — icon
- `.atlas-toast__title` (p), optional — title
- `.atlas-toast__message` (p) — message
- `.atlas-toast__action` (button), optional — action
- `.atlas-toast__dismiss` (button), optional — dismiss

Example: Basic

```html
<section class="atlas-toast-region" aria-label="Notifications" popover="manual"></section>
<button type="button" class="atlas-button" id="toast-save">Save</button>
<script>
  const { toast } = window.Atlas;
  document.getElementById("toast-save").addEventListener("click", () => toast("Settings saved.", { tone: "success" }));
</script>
```

## toc

On-this-page contents: in-page links with a scrollspy (IntersectionObserver) that sets aria-current="location". Nested, sticky, collapses on small screens.

Parts:

- `.atlas-toc` (nav) — root
- `.atlas-toc__title` (h2), optional — title
- `.atlas-toc__details` (details), optional — details
- `.atlas-toc__summary` (summary), optional — summary
- `.atlas-toc__list` (ol) — list
- `.atlas-toc__link` (a) — link

Example: Basic with nested levels

```html
<nav class="atlas-toc" aria-labelledby="toc-b-h">
  <h2 class="atlas-toc__title" id="toc-b-h">On this page</h2>
  <ol class="atlas-toc__list">
    <li><a class="atlas-toc__link" href="#toc-b-intro" aria-current="location">Introduction</a></li>
    <li><a class="atlas-toc__link" href="#toc-b-install">Installation</a>
      <ol class="atlas-toc__list">
        <li><a class="atlas-toc__link" href="#toc-b-npm">With npm</a></li>
        <li><a class="atlas-toc__link" href="#toc-b-cdn">From a CDN</a></li>
      </ol>
    </li>
    <li><a class="atlas-toc__link" href="#toc-b-usage">Usage</a></li>
  </ol>
</nav>
```

## toggletip

Info button that opens a short status message. Works for touch, keyboard and screen readers; use instead of a tooltip for essential hints.

Parts:

- `.atlas-toggletip` (span) — root
- `.atlas-toggletip__trigger` (button) — trigger
- `.atlas-toggletip__content` (span) — content

Example: Basic

```html
<span class="atlas-toggletip">
  <button type="button" class="atlas-toggletip__trigger" aria-label="More information about fees" popovertarget="tt-fees"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6.5v.01"/></svg></button>
  <span id="tt-fees" class="atlas-toggletip__content" popover="auto" role="status">Fees are charged monthly and shown on your statement.</span>
</span>
```

## toolbar

Toolbar (APG) for three or more related controls: one tab stop, arrow keys move, RTL-aware, horizontal or vertical.

Parts:

- `.atlas-toolbar` (div) — root
- `.atlas-toolbar__group` (div), optional — group
- `.atlas-toolbar__button` (button), optional — button
- `.atlas-toolbar__separator` (div), optional — separator

Example: Basic

```html
<div class="atlas-toolbar" role="toolbar" aria-label="Text formatting">
  <button type="button" class="atlas-toolbar__button" aria-pressed="false">Bold</button>
  <button type="button" class="atlas-toolbar__button" aria-pressed="false">Italic</button>
  <div class="atlas-toolbar__separator" role="separator" aria-orientation="vertical"></div>
  <button type="button" class="atlas-toolbar__button">Link</button>
  <button type="button" class="atlas-toolbar__button" aria-disabled="true">Image</button>
</div>
```

## tooltip

Short text description for a control on hover and keyboard focus. Dismissible, hoverable, persistent (1.4.13). No interactive content.

Parts:

- `[aria-describedby]` (button|a) — trigger
- `.atlas-tooltip` (div) — root

Example: Basic

```html
<button type="button" class="atlas-button" aria-describedby="tip-save">Save</button>
<div id="tip-save" class="atlas-tooltip" role="tooltip" popover="manual" data-atlas-placement="block-start">Save changes (Ctrl+S)</div>
```

## tour

Product tour of coachmarks: one step popover at a time, anchored to a target over a spotlight scrim. Next, Back, Skip, progress dots, focus management, Escape.

Parts:

- `.atlas-tour` (ol) — root
- `.atlas-tour__step` (li) — step
- `.atlas-tour__title` (h3) — title
- `.atlas-tour__body` (p), optional — body
- `.atlas-tour__scrim` (div), optional — scrim
- `.atlas-tour__spotlight` (div), optional — spotlight
- `.atlas-tour__card` (div), optional — card
- `.atlas-tour__progress` (div), optional — progress
- `.atlas-tour__count` (span), optional — count
- `.atlas-tour__dots` (ol), optional — dots
- `.atlas-tour__dot` (li), optional — dot
- `.atlas-tour__footer` (div), optional — footer

Example: Basic

```html
<div class="atlas-cluster atlas-border atlas-radius-lg ds-pad-3">
  <button type="button" id="tour-search" class="atlas-button" data-variant="secondary">Search</button>
  <button type="button" id="tour-alerts" class="atlas-button" data-variant="secondary">Alerts</button>
  <button type="button" id="tour-profile" class="atlas-button" data-variant="secondary">Profile</button>
  <button type="button" class="atlas-button" data-variant="primary" data-atlas-tour-start="tour-basic">Take the tour</button>
</div>
<ol id="tour-basic" class="atlas-tour" aria-label="Interface tour">
  <li class="atlas-tour__step" data-atlas-target="#tour-search">
    <h3 class="atlas-tour__title">Find anything</h3>
    <p class="atlas-tour__body">Search covers files, people and settings.</p>
  </li>
  <li class="atlas-tour__step" data-atlas-target="#tour-alerts" data-atlas-placement="block-end" data-atlas-align="center">
    <h3 class="atlas-tour__title">Stay informed</h3>
    <p class="atlas-tour__body">Alerts collect everything that needs you.</p>
  </li>
  <li class="atlas-tour__step" data-atlas-target="#tour-profile" data-atlas-align="end">
    <h3 class="atlas-tour__title">Your account</h3>
    <p class="atlas-tour__body">Change preferences and sign out here.</p>
  </li>
</ol>
```

## tree-view

Hierarchical tree (APG): roving focus, expand/collapse with RTL-aware arrows, typeahead, single selection.

Parts:

- `.atlas-tree` (ul) — root
- `[role=treeitem]` (li) — item
- `.atlas-tree__row` (div) — row
- `.atlas-tree__toggle` (span), optional — toggle
- `.atlas-tree__icon` (svg), optional — icon
- `.atlas-tree__label` (span) — label
- `[role=group]` (ul), optional — group

Example: Basic

```html
<ul class="atlas-tree" role="tree" aria-label="Project files">
  <li role="treeitem" aria-expanded="true" aria-selected="false" tabindex="0">
    <div class="atlas-tree__row"><span class="atlas-tree__toggle" aria-hidden="true"></span><svg class="atlas-tree__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.5h5l1.5 2h8.5v8h-15z"/></svg><span class="atlas-tree__label">src</span></div>
    <ul role="group">
      <li role="treeitem" aria-selected="false" tabindex="-1"><div class="atlas-tree__row"><span class="atlas-tree__toggle" aria-hidden="true"></span><span class="atlas-tree__label">index.html</span></div></li>
      <li role="treeitem" aria-selected="false" tabindex="-1"><div class="atlas-tree__row"><span class="atlas-tree__toggle" aria-hidden="true"></span><span class="atlas-tree__label">styles.css</span></div></li>
    </ul>
  </li>
  <li role="treeitem" aria-expanded="false" aria-selected="false" tabindex="-1">
    <div class="atlas-tree__row"><span class="atlas-tree__toggle" aria-hidden="true"></span><svg class="atlas-tree__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.5h5l1.5 2h8.5v8h-15z"/></svg><span class="atlas-tree__label">docs</span></div>
    <ul role="group"><li role="treeitem" aria-selected="false" tabindex="-1"><div class="atlas-tree__row"><span class="atlas-tree__toggle" aria-hidden="true"></span><span class="atlas-tree__label">guide.md</span></div></li></ul>
  </li>
</ul>
```

## avatar

Person or entity image or initials. Initials are hidden; the adjacent name is the text.

Parts:

- `.atlas-avatar` — root
- `.atlas-avatar__initials`, optional — initials
- `.atlas-avatar-group`, optional — group
- `.atlas-avatar-group__more`, optional — more

Example: Sizes: small, medium (default), large and extra large

```html
<div class="atlas-cluster" data-gap="4">
    <span class="atlas-avatar" data-size="sm" aria-hidden="true"><span class="atlas-avatar__initials">AL</span></span><span class="atlas-avatar" aria-hidden="true"><span class="atlas-avatar__initials">AL</span></span><span class="atlas-avatar" data-size="lg" aria-hidden="true"><span class="atlas-avatar__initials">AL</span></span><span class="atlas-avatar" data-size="xl" aria-hidden="true"><span class="atlas-avatar__initials">AL</span></span>
  </div>
```

## avatar-group

Overlapping avatar stack with group sizes, overlap control, an overflow count that is real text, and an accessible group name. Builds on avatar.

Parts:

- `.atlas-avatar-group` (ul aria-label) — root
- `.atlas-avatar-group > li` (li) — item
- `.atlas-avatar` (span role=img) — avatar
- `.atlas-avatar-group__more` (span), optional — more

Example: Canonical

```html
<ul class="atlas-avatar-group" aria-label="Project members" data-size="md" data-max="3" data-atlas-avatar-group>
  <li><span class="atlas-avatar" role="img" aria-label="Ada Lovelace"><span class="atlas-avatar__initials">AL</span></span></li>
  <!-- more li items; members past data-max are hidden and a count is appended -->
</ul>
```

## badge

Small status or count label. Meaning is in the text; tone adds icon, border and colour.

Parts:

- `.atlas-badge` — root
- `.atlas-badge__icon`, optional — icon

Example: Every tone in every variant (tone is carried by text, icon and border, not fill alone)

```html
<div class="atlas-table-wrap" role="region" aria-labelledby="bd-cap" tabindex="0"><table class="atlas-table">
    <caption class="atlas-table__caption" id="bd-cap">Badge tones by variant</caption>
    <thead><tr><th scope="col">Tone</th><th scope="col">Subtle (default)</th><th scope="col">Solid</th><th scope="col">Outline</th></tr></thead>
    <tbody>
      <tr><th scope="row">neutral</th><td><span class="atlas-badge">Draft</span></td><td><span class="atlas-badge" data-variant="solid">Draft</span></td><td><span class="atlas-badge" data-variant="outline">Draft</span></td></tr>
      <tr><th scope="row">brand</th><td><span class="atlas-badge" data-tone="brand">New</span></td><td><span class="atlas-badge" data-tone="brand" data-variant="solid">New</span></td><td><span class="atlas-badge" data-tone="brand" data-variant="outline">New</span></td></tr>
      <tr><th scope="row">info</th><td><span class="atlas-badge" data-tone="info"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>In review</span></td><td><span class="atlas-badge" data-tone="info" data-variant="solid"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>In review</span></td><td><span class="atlas-badge" data-tone="info" data-variant="outline"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>In review</span></td></tr>
      <tr><th scope="row">success</th><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td><span class="atlas-badge" data-tone="success" data-variant="solid"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td><span class="atlas-badge" data-tone="success" data-variant="outline"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td></tr>
      <tr><th scope="row">warning</th><td><span class="atlas-badge" data-tone="warning"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6.5 11.5h-13zM7.25 6h1.5v3.5h-1.5zM7.25 10.5h1.5V12h-1.5z"/></svg>Due soon</span></td><td><span class="atlas-badge" data-tone="warning" data-variant="solid"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6.5 11.5h-13zM7.25 6h1.5v3.5h-1.5zM7.25 10.5h1.5V12h-1.5z"/></svg>Due soon</span></td><td><span class="atlas-badge" data-tone="warning" data-variant="outline"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6.5 11.5h-13zM7.25 6h1.5v3.5h-1.5zM7.25 10.5h1.5V12h-1.5z"/></svg>Due soon</span></td></tr>
      <tr><th scope="row">danger</th><td><span class="atlas-badge" data-tone="danger"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Overdue</span></td><td><span class="atlas-badge" data-tone="danger" data-variant="solid"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Overdue</span></td><td><span class="atlas-badge" data-tone="danger" data-variant="outline"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Overdue</span></td></tr>
    </tbody>
  </table></div>
```

## card

Surface that groups related content with at most one primary action (stretched title link).

Parts:

- `.atlas-card` — root
- `.atlas-card__media`, optional — media
- `.atlas-card__header`, optional — header
- `.atlas-card__title` — title
- `.atlas-card__body`, optional — body
- `.atlas-card__footer`, optional — footer
- `.atlas-card__actions`, optional — actions
- `.atlas-card__subtitle`, optional — subtitle

Example: Outlined, raised and filled variants

```html
<div class="atlas-grid" data-cols="3" data-gap="4">
    <article class="atlas-card" data-variant="outlined">
      <div class="atlas-card__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23cfe3d6%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f2c14e%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%232f6b4a%22%2F%3E%3C%2Fsvg%3E" alt="Green hills under a pale sky with a low sun" width="640" height="360"></div>
      <div class="atlas-card__header"><h3 class="atlas-card__title"><a href="#quarterly-report">Quarterly report</a></h3><p class="atlas-card__subtitle">Updated 2 days ago</p></div>
      <div class="atlas-card__body"><p>Revenue, retention and support volume for Q3.</p></div>
      <div class="atlas-card__footer"><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Published</span></div>
    </article>
    <article class="atlas-card" data-variant="raised">
      <div class="atlas-card__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23d8e2f0%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f4a259%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%233d5a80%22%2F%3E%3C%2Fsvg%3E" alt="Blue hills under a grey sky with an orange sun" width="640" height="360"></div>
      <div class="atlas-card__header"><h3 class="atlas-card__title"><a href="#risk-review">Risk review</a></h3><p class="atlas-card__subtitle">Updated 5 days ago</p></div>
      <div class="atlas-card__body"><p>Exposure by region and the three largest open items.</p></div>
      <div class="atlas-card__footer"><span class="atlas-badge" data-tone="info"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>In review</span></div>
    </article>
    <article class="atlas-card" data-variant="filled">
      <div class="atlas-card__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23f0e1cf%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%235b8c5a%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%238a5a2b%22%2F%3E%3C%2Fsvg%3E" alt="Brown hills with a green sun" width="640" height="360"></div>
      <div class="atlas-card__header"><h3 class="atlas-card__title"><a href="#payments-audit">Payments audit</a></h3><p class="atlas-card__subtitle">Updated last week</p></div>
      <div class="atlas-card__body"><p>Reconciliation results for November.</p></div>
      <div class="atlas-card__footer"><span class="atlas-badge">Draft</span></div>
    </article>
  </div>
```

## carousel

Scroll-snap carousel with required Prev/Next buttons. No auto-rotation.

Parts:

- `.atlas-carousel` — root
- `.atlas-carousel__viewport` — viewport
- `.atlas-carousel__slide` — slide
- `.atlas-carousel__controls`, optional — controls
- `.atlas-carousel__button` — button
- `.atlas-carousel__status`, optional — status
- `.atlas-carousel__buttons`, optional — buttons

Example: One slide per view with figures (previous is disabled on the first slide)

```html
<div class="ds-narrow-wide"><section class="atlas-carousel" role="region" aria-roledescription="carousel" aria-label="Product highlights">
    <div class="atlas-carousel__viewport" role="group" aria-label="Slides" tabindex="0">
      <div class="atlas-carousel__slide" role="group" aria-roledescription="slide" aria-label="1 of 4"><figure class="atlas-figure" data-ratio="16-9"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23cfe3d6%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f2c14e%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%232f6b4a%22%2F%3E%3C%2Fsvg%3E" alt="Green hills with a pale sun" width="640" height="360"></div><figcaption class="atlas-figure__caption">Dubai office opening</figcaption></figure></div>
      <div class="atlas-carousel__slide" role="group" aria-roledescription="slide" aria-label="2 of 4"><figure class="atlas-figure" data-ratio="16-9"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23d8e2f0%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f4a259%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%233d5a80%22%2F%3E%3C%2Fsvg%3E" alt="Blue hills at dusk" width="640" height="360"></div><figcaption class="atlas-figure__caption">Riyadh branch</figcaption></figure></div>
      <div class="atlas-carousel__slide" role="group" aria-roledescription="slide" aria-label="3 of 4"><figure class="atlas-figure" data-ratio="16-9"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23f0e1cf%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%235b8c5a%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%238a5a2b%22%2F%3E%3C%2Fsvg%3E" alt="Brown hills at noon" width="640" height="360"></div><figcaption class="atlas-figure__caption">Doha service desk</figcaption></figure></div>
      <div class="atlas-carousel__slide" role="group" aria-roledescription="slide" aria-label="4 of 4"><figure class="atlas-figure" data-ratio="16-9"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23e3dcef%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f2c14e%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%235c4b8a%22%2F%3E%3C%2Fsvg%3E" alt="Purple hills at sunset" width="640" height="360"></div><figcaption class="atlas-figure__caption">Muscat partner event</figcaption></figure></div>
    </div>
    <div class="atlas-carousel__controls">
      <span class="atlas-carousel__status" aria-hidden="true"></span>
      <div class="atlas-carousel__buttons">
        <button type="button" class="atlas-carousel__button" data-atlas-carousel="prev" aria-label="Previous slide"><svg class="atlas-flip-rtl" viewBox="0 0 16 16" aria-hidden="true" stroke-width="1.5"><path d="M10 3L5 8l5 5"/></svg></button>
        <button type="button" class="atlas-carousel__button" data-atlas-carousel="next" aria-label="Next slide"><svg class="atlas-flip-rtl" viewBox="0 0 16 16" aria-hidden="true" stroke-width="1.5"><path d="M6 3l5 5-5 5"/></svg></button>
      </div>
    </div>
  </section></div>
```

## chart-frame

Frame for hand-authored SVG charts: dataviz colours, legend, text summary and data table fallback. No chart engine.

Parts:

- `.atlas-chart-frame` — root
- `.atlas-chart-frame__title` — title
- `.atlas-chart-frame__desc` — desc
- `.atlas-chart-frame__plot` — plot
- `.atlas-chart-frame__legend`, optional — legend
- `.atlas-chart-frame__data` — data
- `.atlas-chart-frame__axis`, optional — axis
- `.atlas-chart-frame__grid`, optional — grid
- `.atlas-chart-frame__header`, optional — header
- `.atlas-chart-frame__label`, optional — label
- `.atlas-chart-frame__legend-item`, optional — legend-item
- `.atlas-chart-frame__line`, optional — line
- `.atlas-chart-frame__point`, optional — point
- `.atlas-chart-frame__swatch`, optional — swatch
- `.atlas-chart-frame__tick`, optional — tick

Example: Line chart: series differ by colour, marker shape and dash, with direct labels (data from datasets/charts.json)

```html
<figure class="atlas-chart-frame">
    <div class="atlas-chart-frame__header">
      <h3 class="atlas-chart-frame__title" id="cf1-t">Sign-ups by month</h3>
      <p class="atlas-chart-frame__desc" id="cf1-d">Web sign-ups rose from 32 to 58, app sign-ups from 20 to 36 and partner sign-ups from 8 to 19 between July and December 2026.</p>
    </div>
    <div class="atlas-chart-frame__plot" role="img" aria-labelledby="cf1-t cf1-d" tabindex="0">
      <svg viewBox="0 0 480 240" aria-hidden="true"><line class="atlas-chart-frame__axis" x1="48" x2="456" y1="204" y2="204"/><text class="atlas-chart-frame__tick" x="40" y="208" text-anchor="end">0</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="175" y2="175"/><text class="atlas-chart-frame__tick" x="40" y="179" text-anchor="end">10</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="146" y2="146"/><text class="atlas-chart-frame__tick" x="40" y="150" text-anchor="end">20</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="117" y2="117"/><text class="atlas-chart-frame__tick" x="40" y="121" text-anchor="end">30</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="88" y2="88"/><text class="atlas-chart-frame__tick" x="40" y="92" text-anchor="end">40</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="59" y2="59"/><text class="atlas-chart-frame__tick" x="40" y="63" text-anchor="end">50</text><line class="atlas-chart-frame__grid" x1="48" x2="456" y1="30" y2="30"/><text class="atlas-chart-frame__tick" x="40" y="34" text-anchor="end">60</text><text class="atlas-chart-frame__tick" x="48" y="228" text-anchor="start">Jul</text><text class="atlas-chart-frame__tick" x="129.6" y="228" text-anchor="middle">Aug</text><text class="atlas-chart-frame__tick" x="211.2" y="228" text-anchor="middle">Sep</text><text class="atlas-chart-frame__tick" x="292.8" y="228" text-anchor="middle">Oct</text><text class="atlas-chart-frame__tick" x="374.4" y="228" text-anchor="middle">Nov</text><text class="atlas-chart-frame__tick" x="456" y="228" text-anchor="end">Dec</text><path class="atlas-chart-frame__line" data-series="1" d="M48 111.2 L129.6 93.8 L211.2 102.5 L292.8 76.4 L374.4 56.1 L456 35.8"/><circle class="atlas-chart-frame__point" data-series="1" cx="48" cy="111.2" r="4.5"/><circle class="atlas-chart-frame__point" data-series="1" cx="129.6" cy="93.8" r="4.5"/><circle class="atlas-chart-frame__point" data-series="1" cx="211.2" cy="102.5" r="4.5"/><circle class="atlas-chart-frame__point" data-series="1" cx="292.8" cy="76.4" r="4.5"/><circle class="atlas-chart-frame__point" data-series="1" cx="374.4" cy="56.1" r="4.5"/><circle class="atlas-chart-frame__point" data-series="1" cx="456" cy="35.8" r="4.5"/><path class="atlas-chart-frame__line" data-series="2" data-dash="dashed" d="M48 146 L129.6 134.4 L211.2 119.9 L292.8 125.7 L374.4 108.3 L456 99.6"/><rect class="atlas-chart-frame__point" data-series="2" x="44" y="142" width="8" height="8"/><rect class="atlas-chart-frame__point" data-series="2" x="125.6" y="130.4" width="8" height="8"/><rect class="atlas-chart-frame__point" data-series="2" x="207.2" y="115.9" width="8" height="8"/><rect class="atlas-chart-frame__point" data-series="2" x="288.8" y="121.7" width="8" height="8"/><rect class="atlas-chart-frame__point" data-series="2" x="370.4" y="104.3" width="8" height="8"/><rect class="atlas-chart-frame__point" data-series="2" x="452" y="95.6" width="8" height="8"/><path class="atlas-chart-frame__line" data-series="3" data-dash="dotted" d="M48 180.8 L129.6 177.9 L211.2 169.2 L292.8 160.5 L374.4 163.4 L456 148.9"/><path class="atlas-chart-frame__point" data-series="3" d="M48 174.8L54 180.8L48 186.8L42 180.8z"/><path class="atlas-chart-frame__point" data-series="3" d="M129.6 171.9L135.6 177.9L129.6 183.9L123.6 177.9z"/><path class="atlas-chart-frame__point" data-series="3" d="M211.2 163.2L217.2 169.2L211.2 175.2L205.2 169.2z"/><path class="atlas-chart-frame__point" data-series="3" d="M292.8 154.5L298.8 160.5L292.8 166.5L286.8 160.5z"/><path class="atlas-chart-frame__point" data-series="3" d="M374.4 157.4L380.4 163.4L374.4 169.4L368.4 163.4z"/><path class="atlas-chart-frame__point" data-series="3" d="M456 142.9L462 148.9L456 154.9L450 148.9z"/><text class="atlas-chart-frame__label" x="446" y="25.8" text-anchor="end">Web</text><text class="atlas-chart-frame__label" x="446" y="89.6" text-anchor="end">App</text><text class="atlas-chart-frame__label" x="446" y="138.9" text-anchor="end">Partners</text></svg>
    </div>
    <ul class="atlas-chart-frame__legend" role="list">
      <li class="atlas-chart-frame__legend-item"><span class="atlas-chart-frame__swatch" data-series="1" data-marker="circle"></span>Web</li>
      <li class="atlas-chart-frame__legend-item"><span class="atlas-chart-frame__swatch" data-series="2" data-marker="square" data-dash="dashed"></span>App (dashed)</li>
      <li class="atlas-chart-frame__legend-item"><span class="atlas-chart-frame__swatch" data-series="3" data-marker="diamond"></span>Partners (dotted)</li>
    </ul>
    <details class="atlas-chart-frame__data"><summary>View data table</summary>
      <div class="atlas-table-wrap" role="region" aria-labelledby="cf1-dt" tabindex="0"><table class="atlas-table"><caption class="atlas-table__caption" id="cf1-dt">Sign-ups by month</caption><thead><tr><th scope="col">Month</th><th scope="col" data-align="end">Web</th><th scope="col" data-align="end">App</th><th scope="col" data-align="end">Partners</th></tr></thead><tbody><tr><th scope="row">Jul</th><td data-align="end"><bdi>32</bdi></td><td data-align="end"><bdi>20</bdi></td><td data-align="end"><bdi>8</bdi></td></tr><tr><th scope="row">Aug</th><td data-align="end"><bdi>38</bdi></td><td data-align="end"><bdi>24</bdi></td><td data-align="end"><bdi>9</bdi></td></tr><tr><th scope="row">Sep</th><td data-align="end"><bdi>35</bdi></td><td data-align="end"><bdi>29</bdi></td><td data-align="end"><bdi>12</bdi></td></tr><tr><th scope="row">Oct</th><td data-align="end"><bdi>44</bdi></td><td data-align="end"><bdi>27</bdi></td><td data-align="end"><bdi>15</bdi></td></tr><tr><th scope="row">Nov</th><td data-align="end"><bdi>51</bdi></td><td data-align="end"><bdi>33</bdi></td><td data-align="end"><bdi>14</bdi></td></tr><tr><th scope="row">Dec</th><td data-align="end"><bdi>58</bdi></td><td data-align="end"><bdi>36</bdi></td><td data-align="end"><bdi>19</bdi></td></tr></tbody></table></div>
    </details>
  </figure>
```

## code-block

Preformatted code with a language label and a copy button. Always left-to-right.

Parts:

- `.atlas-code-block` — root
- `.atlas-code-block__header`, optional — header
- `.atlas-code-block__lang`, optional — lang
- `.atlas-code-block__copy`, optional — copy
- `.atlas-code-block__status`, optional — status
- `.atlas-code-block__pre` — pre
- `.atlas-code-block__tools`, optional — tools

Example: HTML with a copy button

```html
<figure class="atlas-code-block">
    <figcaption class="atlas-code-block__header">
      <span class="atlas-code-block__lang">HTML</span>
      <span class="atlas-code-block__tools"><span class="atlas-code-block__status" aria-hidden="true"></span>
      <button type="button" class="atlas-code-block__copy"><svg viewBox="0 0 16 16" aria-hidden="true" stroke-width="1.5"><rect x="5" y="5" width="8" height="8" rx="1"/><path d="M3 11V4a1 1 0 011-1h7"/></svg><span>Copy code</span></button></span>
    </figcaption>
    <pre class="atlas-code-block__pre" tabindex="0" aria-label="HTML code sample" dir="ltr"><code>&lt;span class=&quot;atlas-badge&quot; data-tone=&quot;success&quot;&gt;Active&lt;/span&gt;</code></pre>
  </figure>
```

## data-grid

Interactive grid: roving focus, sort, selection, inline edit and keyboard-accessible column resize.

Parts:

- `atlas-data-grid` — host
- `atlas-data-grid > table` — table
- `.atlas-data-grid__select-cell`, optional — select-cell
- `.atlas-data-grid__resizer`, optional — resizer
- `.atlas-data-grid__editor`, optional — editor
- `.atlas-data-grid__resize-buttons`, optional — resize-buttons
- `.atlas-data-grid__resize-btn`, optional — resize-btn

Example: Selectable, sortable, editable and resizable (rows from datasets/team.json)

```html
<!-- 24 rows generated from examples/data/datasets/team.json; paging is done by the grid (page-size). -->
  <atlas-data-grid selectable="multiple" resizable page-size="8">
    <table aria-label="Team members">
      <thead><tr>
        <th class="atlas-data-grid__select-cell" data-atlas-width="3.5"><input type="checkbox" aria-label="Select all rows"><span class="atlas-sr-only">Select</span></th>
        <th data-atlas-sortable data-atlas-key="name" data-atlas-width="14">Name</th>
        <th data-atlas-sortable data-atlas-key="role" data-atlas-width="16">Role</th>
        <th data-atlas-sortable data-atlas-key="department" data-atlas-width="12">Department</th>
        <th data-atlas-sortable data-atlas-key="seats" data-align="end" data-atlas-width="8">Seats</th>
        <th data-atlas-sortable data-atlas-key="status" data-atlas-width="10">Status</th>
        <th data-atlas-sortable data-atlas-key="lastActive" data-atlas-width="11">Last active</th>
      </tr></thead>
      <tbody>
        <tr data-atlas-id="u01"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Ada Lovelace"></td><th scope="row"><bdi>Ada Lovelace</bdi></th><td data-atlas-editable>Staff engineer</td><td>Platform</td><td data-align="end" data-atlas-editable data-atlas-type="number">12</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-08"><time datetime="2026-12-08"><bdi>8 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u02"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Grace Hopper"></td><th scope="row"><bdi>Grace Hopper</bdi></th><td data-atlas-editable>Engineering manager</td><td>Platform</td><td data-align="end" data-atlas-editable data-atlas-type="number">48</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u03"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Alan Turing"></td><th scope="row"><bdi>Alan Turing</bdi></th><td data-atlas-editable>Data analyst</td><td>Risk</td><td data-align="end" data-atlas-editable data-atlas-type="number">7</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-07"><time datetime="2026-12-07"><bdi>7 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u04"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Katherine Johnson"></td><th scope="row"><bdi>Katherine Johnson</bdi></th><td data-atlas-editable>Principal analyst</td><td>Risk</td><td data-align="end" data-atlas-editable data-atlas-type="number">15</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-05"><time datetime="2026-12-05"><bdi>5 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u05"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Margaret Hamilton"></td><th scope="row"><bdi>Margaret Hamilton</bdi></th><td data-atlas-editable>Software architect</td><td>Payments</td><td data-align="end" data-atlas-editable data-atlas-type="number">31</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u06"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Dennis Ritchie"></td><th scope="row"><bdi>Dennis Ritchie</bdi></th><td data-atlas-editable>Site reliability engineer</td><td>Platform</td><td data-align="end" data-atlas-editable data-atlas-type="number">9</td><td><span class="atlas-badge" data-tone="info"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>Invited</span></td><td data-atlas-value="2026-11-29"><time datetime="2026-11-29"><bdi>29 Nov 2026</bdi></time></td></tr>
        <tr data-atlas-id="u07"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Radia Perlman"></td><th scope="row"><bdi>Radia Perlman</bdi></th><td data-atlas-editable>Network engineer</td><td>Infrastructure</td><td data-align="end" data-atlas-editable data-atlas-type="number">22</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-06"><time datetime="2026-12-06"><bdi>6 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u08"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Fatima Al-Mansoori"></td><th scope="row"><bdi>Fatima Al-Mansoori</bdi></th><td data-atlas-editable>Product designer</td><td>Design</td><td data-align="end" data-atlas-editable data-atlas-type="number">18</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u09"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Tim Berners-Lee"></td><th scope="row"><bdi>Tim Berners-Lee</bdi></th><td data-atlas-editable>Technical writer</td><td>Docs</td><td data-align="end" data-atlas-editable data-atlas-type="number">5</td><td><span class="atlas-badge" data-tone="danger"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Suspended</span></td><td data-atlas-value="2026-10-14"><time datetime="2026-10-14"><bdi>14 Oct 2026</bdi></time></td></tr>
        <tr data-atlas-id="u10"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Barbara Liskov"></td><th scope="row"><bdi>Barbara Liskov</bdi></th><td data-atlas-editable>Security engineer</td><td>Security</td><td data-align="end" data-atlas-editable data-atlas-type="number">27</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-04"><time datetime="2026-12-04"><bdi>4 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u11"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Donald Knuth"></td><th scope="row"><bdi>Donald Knuth</bdi></th><td data-atlas-editable>Staff engineer</td><td>Payments</td><td data-align="end" data-atlas-editable data-atlas-type="number">11</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-02"><time datetime="2026-12-02"><bdi>2 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u12"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Hedy Lamarr"></td><th scope="row"><bdi>Hedy Lamarr</bdi></th><td data-atlas-editable>Mobile engineer</td><td>Mobile</td><td data-align="end" data-atlas-editable data-atlas-type="number">14</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-08"><time datetime="2026-12-08"><bdi>8 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u13"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Linus Torvalds"></td><th scope="row"><bdi>Linus Torvalds</bdi></th><td data-atlas-editable>Release manager</td><td>Infrastructure</td><td data-align="end" data-atlas-editable data-atlas-type="number">36</td><td><span class="atlas-badge" data-tone="info"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>Invited</span></td><td data-atlas-value="2026-12-01"><time datetime="2026-12-01"><bdi>1 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u14"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Annie Easley"></td><th scope="row"><bdi>Annie Easley</bdi></th><td data-atlas-editable>QA lead</td><td>Quality</td><td data-align="end" data-atlas-editable data-atlas-type="number">20</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u15"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Yusuf Al-Hashimi"></td><th scope="row"><bdi>Yusuf Al-Hashimi</bdi></th><td data-atlas-editable>Support lead</td><td>Support</td><td data-align="end" data-atlas-editable data-atlas-type="number">63</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u16"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Sophie Wilson"></td><th scope="row"><bdi>Sophie Wilson</bdi></th><td data-atlas-editable>Hardware engineer</td><td>Infrastructure</td><td data-align="end" data-atlas-editable data-atlas-type="number">6</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-11-30"><time datetime="2026-11-30"><bdi>30 Nov 2026</bdi></time></td></tr>
        <tr data-atlas-id="u17"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Guido van Rossum"></td><th scope="row"><bdi>Guido van Rossum</bdi></th><td data-atlas-editable>Developer advocate</td><td>Docs</td><td data-align="end" data-atlas-editable data-atlas-type="number">10</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-03"><time datetime="2026-12-03"><bdi>3 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u18"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Mary Allen Wilkes"></td><th scope="row"><bdi>Mary Allen Wilkes</bdi></th><td data-atlas-editable>Research engineer</td><td>Risk</td><td data-align="end" data-atlas-editable data-atlas-type="number">4</td><td><span class="atlas-badge" data-tone="danger"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Suspended</span></td><td data-atlas-value="2026-09-18"><time datetime="2026-09-18"><bdi>18 Sep 2026</bdi></time></td></tr>
        <tr data-atlas-id="u19"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Ken Thompson"></td><th scope="row"><bdi>Ken Thompson</bdi></th><td data-atlas-editable>Staff engineer</td><td>Platform</td><td data-align="end" data-atlas-editable data-atlas-type="number">16</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-07"><time datetime="2026-12-07"><bdi>7 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u20"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Lina Haddad"></td><th scope="row"><bdi>Lina Haddad</bdi></th><td data-atlas-editable>Business analyst</td><td>Payments</td><td data-align="end" data-atlas-editable data-atlas-type="number">25</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-08"><time datetime="2026-12-08"><bdi>8 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u21"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Shafi Goldwasser"></td><th scope="row"><bdi>Shafi Goldwasser</bdi></th><td data-atlas-editable>Cryptography lead</td><td>Security</td><td data-align="end" data-atlas-editable data-atlas-type="number">8</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-05"><time datetime="2026-12-05"><bdi>5 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u22"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Vint Cerf"></td><th scope="row"><bdi>Vint Cerf</bdi></th><td data-atlas-editable>Partnerships</td><td>Support</td><td data-align="end" data-atlas-editable data-atlas-type="number">41</td><td><span class="atlas-badge" data-tone="info"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 7h1.5v4.5h-1.5zM7.25 4.5h1.5V6h-1.5z"/></svg>Invited</span></td><td data-atlas-value="2026-12-02"><time datetime="2026-12-02"><bdi>2 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u23"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Anita Borg"></td><th scope="row"><bdi>Anita Borg</bdi></th><td data-atlas-editable>Engineering director</td><td>Platform</td><td data-align="end" data-atlas-editable data-atlas-type="number">52</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-09"><time datetime="2026-12-09"><bdi>9 Dec 2026</bdi></time></td></tr>
        <tr data-atlas-id="u24"><td class="atlas-data-grid__select-cell"><input type="checkbox" aria-label="Select Omar Khayyam"></td><th scope="row"><bdi>Omar Khayyam</bdi></th><td data-atlas-editable>Data scientist</td><td>Risk</td><td data-align="end" data-atlas-editable data-atlas-type="number">13</td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Active</span></td><td data-atlas-value="2026-12-06"><time datetime="2026-12-06"><bdi>6 Dec 2026</bdi></time></td></tr>
      </tbody>
    </table>
  </atlas-data-grid>
```

## description-list

Term and description pairs. Side by side when the container is wide, stacked when narrow.

Parts:

- `.atlas-description-list` — root
- `.atlas-description-list__group` — group
- `.atlas-description-list__term` — term
- `.atlas-description-list__desc` — desc

Example: Details that sit side by side when there is room and stack when there is not

```html
<dl class="atlas-description-list">
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">Account holder</dt><dd class="atlas-description-list__desc"><bdi>Layla Haddad</bdi></dd></div>
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">Account type</dt><dd class="atlas-description-list__desc">Business current account</dd></div>
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">IBAN</dt><dd class="atlas-description-list__desc"><bdi dir="ltr">AE07 0331 2345 6789 0123 456</bdi></dd></div>
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">Opened</dt><dd class="atlas-description-list__desc"><time datetime="2024-03-18"><bdi>18 Mar 2024</bdi></time></dd></div>
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">Status</dt><dd class="atlas-description-list__desc"><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Verified</span></dd></div>
    <div class="atlas-description-list__group"><dt class="atlas-description-list__term">Statement email</dt><dd class="atlas-description-list__desc"><a href="#email">layla.haddad@gulfhorizon.example</a></dd></div>
  </dl>
```

## divider

Horizontal or vertical separator. <hr> when decorative, role=separator when labelled or vertical.

Parts:

- `.atlas-divider` — root
- `.atlas-divider__label`, optional — label

Example: Horizontal: default, subtle and strong

```html
<p>Above the default divider</p>
  <hr class="atlas-divider">
  <p>Between default and subtle</p>
  <hr class="atlas-divider" data-strength="subtle">
  <p>Between subtle and strong</p>
  <hr class="atlas-divider" data-strength="strong">
  <p>Below the strong divider</p>
```

## empty-state

Heading, short reason and one primary action for a blank area.

Parts:

- `.atlas-empty-state` — root
- `.atlas-empty-state__icon`, optional — icon
- `.atlas-empty-state__title` — title
- `.atlas-empty-state__description`, optional — description
- `.atlas-empty-state__actions`, optional — actions

Example: Default: icon, heading, reason and one primary action

```html
<section class="atlas-empty-state" aria-labelledby="e1-t">
    <svg class="atlas-empty-state__icon" viewBox="0 0 24 24" aria-hidden="true" stroke-width="1.5"><path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5"/></svg>
    <h3 class="atlas-empty-state__title" id="e1-t">No invoices yet</h3>
    <p class="atlas-empty-state__description">Invoices you create appear here. Start with your first one.</p>
    <div class="atlas-empty-state__actions"><a class="atlas-button" data-variant="primary" href="#new">Create invoice</a></div>
  </section>
```

## figure

Figure with figcaption and fixed aspect ratio. Alt text is required.

Parts:

- `.atlas-figure` — root
- `.atlas-figure__media` — media
- `.atlas-figure__caption`, optional — caption

Example: Aspect ratios: 16:9, 4:3, 1:1 and 3:4

```html
<div class="atlas-grid" data-cols="4" data-gap="4">
    <figure class="atlas-figure" data-ratio="16-9"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%209%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%2216%22%20height%3D%229%22%20fill%3D%22%23cfe3d6%22%2F%3E%3Ccircle%20cx%3D%2212.16%22%20cy%3D%222.5200000000000005%22%20r%3D%221.17%22%20fill%3D%22%23f2c14e%22%2F%3E%3Cpath%20d%3D%22M0%209V5.58L4.48%203.6L8%205.58L11.52%204.32L16%206.3V9z%22%20fill%3D%22%232f6b4a%22%2F%3E%3C%2Fsvg%3E" alt="Green hills with a pale sun" width="640" height="360"></div><figcaption class="atlas-figure__caption">Figure 1. Ratio 16:9.</figcaption></figure>
    <figure class="atlas-figure" data-ratio="4-3"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%204%203%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%224%22%20height%3D%223%22%20fill%3D%22%23d8e2f0%22%2F%3E%3Ccircle%20cx%3D%223.04%22%20cy%3D%220.8400000000000001%22%20r%3D%220.39%22%20fill%3D%22%23f4a259%22%2F%3E%3Cpath%20d%3D%22M0%203V1.8599999999999999L1.12%201.2000000000000002L2%201.8599999999999999L2.88%201.44L4%202.0999999999999996V3z%22%20fill%3D%22%233d5a80%22%2F%3E%3C%2Fsvg%3E" alt="Blue hills at dusk" width="160" height="120"></div><figcaption class="atlas-figure__caption">Figure 2. Ratio 4:3.</figcaption></figure>
    <figure class="atlas-figure" data-ratio="1-1"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23f0e1cf%22%2F%3E%3Ccircle%20cx%3D%220.76%22%20cy%3D%220.28%22%20r%3D%220.13%22%20fill%3D%22%235b8c5a%22%2F%3E%3Cpath%20d%3D%22M0%201V0.62L0.28%200.4L0.5%200.62L0.72%200.48L1%200.7V1z%22%20fill%3D%22%238a5a2b%22%2F%3E%3C%2Fsvg%3E" alt="Brown hills at noon" width="40" height="40"></div><figcaption class="atlas-figure__caption">Figure 3. Ratio 1:1.</figcaption></figure>
    <figure class="atlas-figure" data-ratio="3-4"><div class="atlas-figure__media"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%203%204%22%20preserveAspectRatio%3D%22xMidYMid%20slice%22%3E%3Crect%20width%3D%223%22%20height%3D%224%22%20fill%3D%22%23e3dcef%22%2F%3E%3Ccircle%20cx%3D%222.2800000000000002%22%20cy%3D%221.12%22%20r%3D%220.52%22%20fill%3D%22%23f2c14e%22%2F%3E%3Cpath%20d%3D%22M0%204V2.48L0.8400000000000001%201.6L1.5%202.48L2.16%201.92L3%202.8V4z%22%20fill%3D%22%235c4b8a%22%2F%3E%3C%2Fsvg%3E" alt="Purple hills at sunset" width="120" height="160"></div><figcaption class="atlas-figure__caption">Figure 4. Ratio 3:4.</figcaption></figure>
  </div>
```

## kbd

Inline key display on native <kbd>: single keys, combos, sizes and an optional platform-aware symbol mode with accessible spoken names.

Parts:

- `.atlas-kbd` (kbd) — key
- `.atlas-kbd-group` (span), optional — group
- `.atlas-kbd-group__sep` (span), optional — separator
- `.atlas-kbd__sym` (span), optional — symbol

Example: Single keys and sizes

```html
<p>Press <kbd class="atlas-kbd">Esc</kbd> to close or <kbd class="atlas-kbd">Enter</kbd> to confirm.</p>
<p class="atlas-cluster">
  <kbd class="atlas-kbd" data-size="sm">Tab</kbd>
  <kbd class="atlas-kbd">Tab</kbd>
  <kbd class="atlas-kbd" data-size="lg">Tab</kbd>
</p>
```

## list

Plain, divided or bordered list. Interactive rows are links or buttons that fill the row.

Parts:

- `.atlas-list` — root
- `.atlas-list__item` — item
- `.atlas-list__main`, optional — main
- `.atlas-list__title`, optional — title
- `.atlas-list__meta`, optional — meta
- `.atlas-list__end`, optional — end
- `.atlas-list__link`, optional — link

Example: Plain list

```html
<ul class="atlas-list" role="list" data-variant="plain">
    <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Design tokens</span><span class="atlas-list__meta">Updated today</span></span><span class="atlas-list__end"><bdi>12</bdi></span></li>
    <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Components</span><span class="atlas-list__meta">Updated yesterday</span></span><span class="atlas-list__end"><bdi>72</bdi></span></li>
    <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Page templates</span><span class="atlas-list__meta">Updated 3 Dec 2026</span></span><span class="atlas-list__end"><bdi>7</bdi></span></li>
  </ul>
```

## media

Video, audio and embedded content in a consistent frame, with captions, transcripts and a fallback for every format.

Parts:

- `.atlas-media` (figure) — root
- `.atlas-media__frame` (div), optional — frame
- `.atlas-media__caption` (figcaption), optional — caption
- `.atlas-media__transcript` (details), optional — transcript
- `.atlas-media__fallback` (p), optional — fallback

Example: Video with sources, captions and a transcript

```html
<figure class="atlas-media">
  <div class="atlas-media__frame">
    <video controls preload="none" poster="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22%231e2f47%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2245%22%20r%3D%2216%22%20fill%3D%22%2384c7ff%22%2F%3E%3Cpath%20d%3D%22M75%2037v16l13-8z%22%20fill%3D%22%231e2f47%22%2F%3E%3C%2Fsvg%3E">
      <source src="media/bulk-payments.webm" type="video/webm">
      <source src="media/bulk-payments.mp4" type="video/mp4">
      <track kind="captions" src="media/bulk-payments.en.vtt" srclang="en" label="English">
      <p class="atlas-media__fallback">Your browser cannot play this video. <a href="media/bulk-payments.mp4">Download it</a>.</p>
    </video>
  </div>
  <figcaption class="atlas-media__caption">Setting up a bulk payment, 2 minutes</figcaption>
  <details class="atlas-media__transcript">
    <summary>Transcript</summary>
    <p>Open Payments, choose Bulk payment, upload the file and check the totals before you submit.</p>
  </details>
</figure>
```

## page-header

Header at the top of main: breadcrumb, optional eyebrow, the page h1, description and actions, with a display size for marketing pages.

Parts:

- `.atlas-page-header` — root
- `.atlas-page-header__eyebrow` (p), optional — eyebrow
- `.atlas-page-header__breadcrumb`, optional — breadcrumb
- `.atlas-page-header__title` — title
- `.atlas-page-header__description`, optional — description
- `.atlas-page-header__actions`, optional — actions

Example: Breadcrumb, title, description and actions

```html
<header class="atlas-page-header">
    <nav class="atlas-page-header__breadcrumb" aria-label="Breadcrumb 1"><a href="#home">Home</a> / <a href="#clients">Clients</a> / <span aria-current="page">Acme Trading Co.</span></nav>
    <h2 class="atlas-page-header__title">Acme Trading Co.</h2>
    <p class="atlas-page-header__description">Client since March 2024. Three open invoices, one of them overdue.</p>
    <div class="atlas-page-header__actions"><button type="button" class="atlas-button" data-variant="secondary">Edit client</button><button type="button" class="atlas-button" data-variant="primary">New invoice</button></div>
  </header>
```

## prose

Long-form content (articles, help pages, policies, release notes) written in plain semantic HTML inside one container.

Parts:

- `.atlas-prose` (article) — root
- `.atlas-prose header` (header), optional — header
- `.atlas-prose hgroup` (hgroup), optional — hgroup
- `.atlas-prose section` (section), optional — section
- `.atlas-prose aside` (aside), optional — aside
- `.atlas-prose footer` (footer), optional — footer
- `.atlas-prose address` (address), optional — address
- `.atlas-prose hr` (hr), optional — hr

Example: Article with hgroup, sections, aside, address and footer

```html
<article class="atlas-prose" aria-labelledby="pr-title">
  <header>
    <hgroup>
      <h2 id="pr-title">Changes to international transfer fees</h2>
      <p>Effective from <time datetime="2027-01-01">1 January 2027</time></p>
    </hgroup>
  </header>
  <p>From January, sending money abroad costs less for most customers. This page explains what changes and what you need to do.</p>
  <section aria-labelledby="pr-what">
    <h3 id="pr-what">What changes</h3>
    <ul>
      <li>Transfers in USD, EUR and GBP drop from USD 12 to USD 9.</li>
      <li>Transfers to other currencies keep the current fee.</li>
    </ul>
  </section>
  <section aria-labelledby="pr-do">
    <h3 id="pr-do">What you need to do</h3>
    <ol>
      <li>Nothing for existing beneficiaries.</li>
      <li>Check new beneficiaries in Payments, then Beneficiaries.</li>
    </ol>
  </section>
  <aside aria-label="Good to know">
    <p>Scheduled transfers created before January use the new fee automatically.</p>
  </aside>
  <hr>
  <dl>
    <dt>Fee</dt><dd>The charge for one outgoing transfer.</dd>
    <dt>Cut-off time</dt><dd>The latest time a transfer is sent the same day.</dd>
  </dl>
  <footer>
    <p>Questions? Contact the payments team.</p>
    <address>Atlas Bank, Payments Operations<br><a href="mailto:payments@example.com">payments@example.com</a></address>
  </footer>
</article>
```

## quote

Block quotation with its source: a blockquote inside a figure, attributed in the figcaption with cite.

Parts:

- `.atlas-quote` (figure) — root
- `.atlas-quote__text` (blockquote) — text
- `.atlas-quote__caption` (figcaption), optional — caption
- `.atlas-quote__caption cite` (cite), optional — source

Example: Quote with attribution

```html
<figure class="atlas-quote">
  <blockquote class="atlas-quote__text" cite="https://example.com/annual-report-2026">
    <p>Digital payments now make up four in five of our transactions, and every one of them is checked in real time.</p>
  </blockquote>
  <figcaption class="atlas-quote__caption">Chief Operating Officer, <cite>Annual Report 2026</cite></figcaption>
</figure>
```

## sparkline

Tiny inline chart of one series as line, bar or area SVG with a text summary, an optional data table and dataviz series colours.

Parts:

- `.atlas-sparkline` (figure) — root
- `.atlas-sparkline__svg` (svg role=img (generated)), optional — svg
- `.atlas-sparkline__line` (path (generated)), optional — line
- `.atlas-sparkline__area` (path (generated)), optional — area
- `.atlas-sparkline__bar` (rect (generated)), optional — bar
- `.atlas-sparkline__baseline` (path (generated, bar)), optional — baseline
- `.atlas-sparkline__end` (path (generated, latest value marker)), optional — end
- `.atlas-sparkline__caption` (figcaption), optional — caption
- `.atlas-sparkline__table` (table), optional — table

Example: Canonical

```html
<figure class="atlas-sparkline" data-atlas-sparkline data-variant="line"
        data-atlas-label="Signups, last 7 days"
        data-atlas-labels="Mon,Tue,Wed,Thu,Fri,Sat,Sun"
        data-atlas-values="12,18,15,24,22,31,40">
</figure>
```

## split-pane

Two resizable panes divided by a window splitter: drag or arrow keys, Home and End, Enter to collapse, min sizes, horizontal and vertical, RTL safe.

Parts:

- `.atlas-split-pane` (div) — root
- `.atlas-split-pane__pane` (div) — pane
- `.atlas-split-pane__separator` (div role=separator tabindex=0) — separator

Example: Canonical

```html
<div class="atlas-split-pane" data-atlas-split-pane data-orientation="horizontal" data-atlas-size="40">
  <div class="atlas-split-pane__pane" id="nav-pane">
    <h3>Folders</h3>
  </div>
  <div class="atlas-split-pane__separator" role="separator" tabindex="0"
       aria-label="Resize folders" aria-controls="nav-pane"
       aria-valuenow="40" aria-valuemin="0" aria-valuemax="85"></div>
  <div class="atlas-split-pane__pane">
    <h3>Messages</h3>
  </div>
</div>
```

## stat

KPI with label, value and an optional delta that is always written out in words.

Parts:

- `.atlas-stat` — root
- `.atlas-stat__label` — label
- `.atlas-stat__value` — value
- `.atlas-stat__delta`, optional — delta
- `.atlas-stat__delta-icon`, optional — icon
- `.atlas-stat__unit`, optional — unit

Example: KPI with a textual delta (the arrow never carries the meaning alone)

```html
<dl class="atlas-stat">
      <dt class="atlas-stat__label">Monthly revenue</dt>
      <dd class="atlas-stat__value"><bdi>48,200</bdi> <span class="atlas-stat__unit">USD</span></dd>
      <dd class="atlas-stat__delta" data-trend="up" data-tone="success"><svg class="atlas-stat__delta-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3l5 6H3zM7 9h2v4H7z"/></svg><span>Up 4.2% vs last month</span></dd>
    </dl>
```

## table

Semantic <table> with caption, scope headers, optional sort, sticky header and responsive scroll.

Parts:

- `.atlas-table-wrap`, optional — wrap
- `.atlas-table` — table
- `.atlas-table__caption` — caption
- `.atlas-table__sort`, optional — sort
- `.atlas-table__sort-icon`, optional — sort-icon
- `.atlas-table col` (col), optional — col

Example: Sortable columns, numbers end-aligned

```html
<div class="atlas-table-wrap" role="region" aria-labelledby="t1-cap" tabindex="0">
    <table class="atlas-table" data-hover>
      <caption class="atlas-table__caption" id="t1-cap">Open invoices, sorted by client</caption>
      <thead><tr><th scope="col" aria-sort="ascending" data-atlas-key="client"><button type="button" class="atlas-table__sort">Client<svg class="atlas-table__sort-icon" viewBox="0 0 16 16" aria-hidden="true"><path data-dir="up" d="M8 2l4 5H4z"/><path data-dir="down" d="M8 14l-4-5h8z"/></svg></button></th><th scope="col" data-atlas-key="due"><button type="button" class="atlas-table__sort">Due<svg class="atlas-table__sort-icon" viewBox="0 0 16 16" aria-hidden="true"><path data-dir="up" d="M8 2l4 5H4z"/><path data-dir="down" d="M8 14l-4-5h8z"/></svg></button></th><th scope="col" data-align="end" data-atlas-key="amount"><button type="button" class="atlas-table__sort">Amount (USD)<svg class="atlas-table__sort-icon" viewBox="0 0 16 16" aria-hidden="true"><path data-dir="up" d="M8 2l4 5H4z"/><path data-dir="down" d="M8 14l-4-5h8z"/></svg></button></th><th scope="col">Status</th></tr></thead>
      <tbody>
        <tr><th scope="row"><bdi>Acme Trading Co.</bdi></th><td data-atlas-sort-value="2026-12-20"><time datetime="2026-12-20"><bdi>20 Dec 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="1250"><bdi>1,250.00</bdi></td><td><span class="atlas-badge" data-tone="warning"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6.5 11.5h-13zM7.25 6h1.5v3.5h-1.5zM7.25 10.5h1.5V12h-1.5z"/></svg>Due soon</span></td></tr>
        <tr><th scope="row"><bdi>Birch &amp; Sons</bdi></th><td data-atlas-sort-value="2026-12-12"><time datetime="2026-12-12"><bdi>12 Dec 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="980"><bdi>980.00</bdi></td><td><span class="atlas-badge" data-tone="danger"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Overdue</span></td></tr>
        <tr><th scope="row"><bdi>Cedar Ltd.</bdi></th><td data-atlas-sort-value="2026-12-05"><time datetime="2026-12-05"><bdi>5 Dec 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="4300"><bdi>4,300.00</bdi></td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Paid</span></td></tr>
        <tr><th scope="row"><bdi>شركة النور للتجارة</bdi></th><td data-atlas-sort-value="2026-12-03"><time datetime="2026-12-03"><bdi>3 Dec 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="12875.5"><bdi>12,875.50</bdi></td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Paid</span></td></tr>
        <tr><th scope="row"><bdi>Delta Logistics</bdi></th><td data-atlas-sort-value="2026-11-27"><time datetime="2026-11-27"><bdi>27 Nov 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="7420"><bdi>7,420.00</bdi></td><td><span class="atlas-badge" data-tone="danger"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM7.25 4h1.5v5h-1.5zM7.25 10h1.5v1.5h-1.5z"/></svg>Overdue</span></td></tr>
        <tr><th scope="row"><bdi>Evergreen Foods</bdi></th><td data-atlas-sort-value="2026-11-20"><time datetime="2026-11-20"><bdi>20 Nov 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="615.75"><bdi>615.75</bdi></td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Paid</span></td></tr>
        <tr><th scope="row"><bdi>Fjord Marine AS</bdi></th><td data-atlas-sort-value="2026-11-13"><time datetime="2026-11-13"><bdi>13 Nov 2026</bdi></time></td><td data-align="end" data-atlas-sort-value="23980"><bdi>23,980.00</bdi></td><td><span class="atlas-badge" data-tone="success"><svg class="atlas-badge__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 11.5L3 8l1-1 2.5 2.5L12 4l1 1z"/></svg>Paid</span></td></tr>
      </tbody>
    </table>
  </div>
```

## tag

Chip for a keyword or filter. Removable tags carry a labelled remove button.

Parts:

- `.atlas-tag-group`, optional — group
- `.atlas-tag` — root
- `.atlas-tag__label` — label
- `.atlas-tag__remove`, optional — remove

Example: Tones

```html
<ul class="atlas-tag-group" role="list" aria-label="Tag tones">
    <li><span class="atlas-tag"><span class="atlas-tag__label">Neutral</span></span></li><li><span class="atlas-tag" data-tone="brand"><span class="atlas-tag__label">Brand</span></span></li><li><span class="atlas-tag" data-tone="info"><span class="atlas-tag__label">In review</span></span></li><li><span class="atlas-tag" data-tone="success"><span class="atlas-tag__label">Verified</span></span></li><li><span class="atlas-tag" data-tone="warning"><span class="atlas-tag__label">Expiring</span></span></li><li><span class="atlas-tag" data-tone="danger"><span class="atlas-tag__label">Blocked</span></span></li>
  </ul>
```

## timeline

Chronological ordered list with decorative markers and <time> values.

Parts:

- `.atlas-timeline` — root
- `.atlas-timeline__item` — item
- `.atlas-timeline__marker` — marker
- `.atlas-timeline__time`, optional — time
- `.atlas-timeline__title` — title
- `.atlas-timeline__body`, optional — body
- `.atlas-timeline__content`, optional — content

Example: Order history with tones and a current step (events from datasets/events.json)

```html
<ol class="atlas-timeline" role="list" aria-label="Order history">
    <li class="atlas-timeline__item" data-tone="success"><span class="atlas-timeline__marker" aria-hidden="true"></span><div class="atlas-timeline__content"><time class="atlas-timeline__time" datetime="2026-12-01T09:14"><bdi>1 Dec 2026, 09:14</bdi></time><span class="atlas-timeline__title">Order placed</span><span class="atlas-timeline__body">Payment of 1,250.00 USD confirmed.</span></div></li>
    <li class="atlas-timeline__item" data-tone="success"><span class="atlas-timeline__marker" aria-hidden="true"></span><div class="atlas-timeline__content"><time class="atlas-timeline__time" datetime="2026-12-03T16:40"><bdi>3 Dec 2026, 16:40</bdi></time><span class="atlas-timeline__title">Shipped</span><span class="atlas-timeline__body">Handed to the carrier. Tracking number DXB-4821-9937.</span></div></li>
    <li class="atlas-timeline__item" data-tone="warning"><span class="atlas-timeline__marker" aria-hidden="true"></span><div class="atlas-timeline__content"><time class="atlas-timeline__time" datetime="2026-12-07T11:05"><bdi>7 Dec 2026, 11:05</bdi></time><span class="atlas-timeline__title">Delayed at customs</span><span class="atlas-timeline__body">Documents were requested again. No action needed from you.</span></div></li>
    <li class="atlas-timeline__item" data-tone="brand" aria-current="step"><span class="atlas-timeline__marker" aria-hidden="true"></span><div class="atlas-timeline__content"><time class="atlas-timeline__time" datetime="2026-12-09T08:30"><bdi>9 Dec 2026, 08:30</bdi></time><span class="atlas-timeline__title">Out for delivery</span><span class="atlas-timeline__body">Expected between 10:00 and 14:00.</span></div></li>
    <li class="atlas-timeline__item"><span class="atlas-timeline__marker" aria-hidden="true"></span><div class="atlas-timeline__content"><time class="atlas-timeline__time" datetime="2026-12-10T00:00"><bdi>10 Dec 2026, 00:00</bdi></time><span class="atlas-timeline__title">Delivered</span></div></li>
  </ol>
```

## amount

A money figure at display size with its currency, an optional sign and trend, and a hide/show mask that swaps the digits for bullets. The mask has three settings — dots, bullets and tap to reveal — picked by a segmented control beside the figure.

Parts:

- `.atlas-amount` (div) — root
- `.atlas-amount__currency` (span), optional — currency
- `.atlas-amount__sign` (span), optional — sign
- `.atlas-amount__value` (span) — value
- `.atlas-amount__digits` (span) — digits
- `.atlas-amount__mask` (span), optional — mask
- `.atlas-amount__note` (span), optional — note
- `.atlas-amount__trend` (span), optional — trend
- `.atlas-amount__toggle` (button), optional — toggle
- `.atlas-amount__toggle-label` (span), optional — toggle-label

Example: Default size, rupees before the amount, with the hide control

```html
<div class="atlas-amount" data-atlas-amount data-mask="off">
  <span class="atlas-amount__currency">₹</span>
  <span class="atlas-amount__value">
    <span class="atlas-amount__digits">12,34,567.89</span>
    <span class="atlas-amount__mask" hidden>••••••••</span>
    <span class="atlas-amount__note atlas-sr-only" hidden>Amount hidden</span>
  </span>
  <button type="button" class="atlas-amount__toggle" aria-pressed="false">
    <span class="atlas-amount__toggle-label atlas-sr-only">Hide amount</span>
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M1.8 10S5.2 6 10 6s8.2 4 8.2 4-3.4 4-8.2 4-8.2-4-8.2-4z"/><circle cx="10" cy="10" r="2.4"/></svg>
  </button>
</div>
```

## limit-bar

Utilisation against an allowance: the fill is what is used, the track is what is left, and both numbers are also in words.

Parts:

- `.atlas-limit-bar` (div) — root
- `.atlas-limit-bar__header` (div), optional — header
- `.atlas-limit-bar__label` (span) — label
- `.atlas-limit-bar__value` (span), optional — value
- `.atlas-limit-bar__track` (div) — track
- `.atlas-limit-bar__used` (span) — used
- `.atlas-limit-bar__remaining` (p), optional — remaining

Example: A daily allowance, partly used

```html
<div class="atlas-limit-bar" data-atlas-limit-bar data-used="4500" data-limit="20000" data-currency="AED">
  <div class="atlas-limit-bar__header">
    <span class="atlas-limit-bar__label">Daily transfer limit</span>
    <span class="atlas-limit-bar__value">AED 4,500.00 used</span>
  </div>
  <div class="atlas-limit-bar__track" style="--atlas-limit-used:22.50%" aria-hidden="true"><span class="atlas-limit-bar__used"></span></div>
  <p class="atlas-limit-bar__remaining">AED 15,500.00 left of AED 20,000.00</p>
</div>
```

## duration-input

Years, months and days as three numeric fields under one legend, with the total in days in words and a day count refused when the month it would land in is unknown.

Parts:

- `.atlas-duration-input` (fieldset) — root
- `.atlas-duration-input__label` (legend) — label
- `.atlas-duration-input__fields` (div) — fields
- `.atlas-duration-input__field` (div) — field
- `.atlas-duration-input__control` (input) — control
- `.atlas-duration-input__unit` (label) — unit
- `.atlas-duration-input__total` (p), optional — total

Example: Two years and six months, with the day total written out

```html
<fieldset class="atlas-duration-input" data-atlas-duration-input data-atlas-max-years="50">
  <legend class="atlas-duration-input__label">Term</legend>
  <div class="atlas-duration-input__fields">
    <div class="atlas-duration-input__field">
      <input class="atlas-text-field atlas-duration-input__control" id="dur-years" data-unit="years" type="text" inputmode="numeric" autocomplete="off" value="2">
      <label class="atlas-duration-input__unit" for="dur-years">Years</label>
    </div>
    <div class="atlas-duration-input__field">
      <input class="atlas-text-field atlas-duration-input__control" id="dur-months" data-unit="months" type="text" inputmode="numeric" autocomplete="off" value="6">
      <label class="atlas-duration-input__unit" for="dur-months">Months</label>
    </div>
    <div class="atlas-duration-input__field">
      <input class="atlas-text-field atlas-duration-input__control" id="dur-days" data-unit="days" type="text" inputmode="numeric" autocomplete="off" value="0">
      <label class="atlas-duration-input__unit" for="dur-days">Days</label>
    </div>
  </div>
  <p class="atlas-duration-input__total">910 days (2 years, 6 months)</p>
</fieldset>
```

## notification-row

One thing that happened: icon, title, body, when, unread state and a link, in a list that carries its own unread count.

Parts:

- `.atlas-notification-list` (div) — list
- `.atlas-notification-list__count` (p), optional — count
- `.atlas-notification-list__items` (ul) — items
- `.atlas-notification-row` (div) — row
- `.atlas-notification-row__icon` (span) — icon
- `.atlas-notification-row__text` (div) — text
- `.atlas-notification-row__title` (a) — title
- `.atlas-notification-row__body` (p), optional — body
- `.atlas-notification-row__time` (time), optional — time

Example: Two unread rows and one already read

```html
<div class="atlas-notification-list" data-atlas-notification-list>
  <p class="atlas-notification-list__count" role="status">2 unread</p>
  <ul class="atlas-notification-list__items" aria-label="Notifications">
    <li>
      <div class="atlas-notification-row" data-unread="true">
        <span class="atlas-notification-row__icon" data-tone="success"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg></span>
        <div class="atlas-notification-row__text">
          <a class="atlas-notification-row__title" href="#notif-salary">Salary credited</a>
          <p class="atlas-notification-row__body">₹1,84,500.00 from Meridian Systems arrived in the operating account.</p>
        </div>
        <time class="atlas-notification-row__time" datetime="2026-12-15T09:12">09:12</time>
      </div>
    </li>
    <li>
      <div class="atlas-notification-row" data-unread="true">
        <span class="atlas-notification-row__icon" data-tone="warning"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 3.5 17.5 17h-15z"/><path d="M10 8v4M10 14.5v.5"/></svg></span>
        <div class="atlas-notification-row__text">
          <a class="atlas-notification-row__title" href="#notif-limit">Daily limit nearly used</a>
          <p class="atlas-notification-row__body">AED 2,000.00 of the AED 20,000.00 daily transfer limit is left.</p>
        </div>
        <time class="atlas-notification-row__time" datetime="2026-12-14T18:40">Yesterday</time>
      </div>
    </li>
    <li>
      <div class="atlas-notification-row">
        <span class="atlas-notification-row__icon" data-tone="info"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 13V8.5a5 5 0 0 1 10 0V13l1.5 2h-13z"/><path d="M8 17.5h4"/></svg></span>
        <div class="atlas-notification-row__text">
          <a class="atlas-notification-row__title" href="#notif-statement">November statement is ready</a>
          <p class="atlas-notification-row__body">01 to 30 Nov 2026, all four accounts.</p>
        </div>
        <time class="atlas-notification-row__time" datetime="2026-12-12">12 Dec</time>
      </div>
    </li>
  </ul>
</div>
```

## export-menu

One control that asks the server for a file in one of a few formats, each with a line on what it is for.

Parts:

- `.atlas-export-menu` (div) — root
- `.atlas-export-menu__trigger` (button) — trigger
- `.atlas-export-menu__caret` (svg), optional — caret
- `.atlas-export-menu__menu` (div) — menu
- `.atlas-export-menu__item` (button) — item
- `.atlas-export-menu__format` (span) — format
- `.atlas-export-menu__text` (span) — text
- `.atlas-export-menu__description` (span), optional — description

Example: Three formats, each with a sentence

```html
<div class="atlas-export-menu">
  <button type="button" id="exp-trigger" class="atlas-button atlas-export-menu__trigger" data-variant="secondary" aria-haspopup="menu" aria-expanded="false" aria-controls="exp-menu" popovertarget="exp-menu">
    <svg class="atlas-button__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M10 3v9m0 0L6.5 8.5M10 12l3.5-3.5M4 15.5h12"/></svg>
    <span>Export</span>
    <svg class="atlas-export-menu__caret" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m5.5 8 4.5 4.5L14.5 8z"/></svg>
  </button>
  <div id="exp-menu" class="atlas-menu atlas-export-menu__menu" role="menu" popover="auto" aria-labelledby="exp-trigger">
    <button type="button" class="atlas-menu__item atlas-export-menu__item" role="menuitem" data-atlas-value="pdf">
      <span class="atlas-export-menu__format">PDF</span>
      <span class="atlas-export-menu__text"><span class="atlas-menu__label">Statement</span><span class="atlas-export-menu__description">Every page of the period you picked, laid out for printing or email.</span></span>
    </button>
    <button type="button" class="atlas-menu__item atlas-export-menu__item" role="menuitem" data-atlas-value="xls">
      <span class="atlas-export-menu__format">XLS</span>
      <span class="atlas-export-menu__text"><span class="atlas-menu__label">Spreadsheet</span><span class="atlas-export-menu__description">One row per movement, for a reconciliation in Excel.</span></span>
    </button>
    <button type="button" class="atlas-menu__item atlas-export-menu__item" role="menuitem" data-atlas-value="mt940">
      <span class="atlas-export-menu__format">MT940</span>
      <span class="atlas-export-menu__text"><span class="atlas-menu__label">SWIFT file</span><span class="atlas-export-menu__description">The tagged format your accountant imports into their own system.</span></span>
    </button>
  </div>
</div>
```

## row-actions

The contextual actions of one table row behind one compact trigger, with the destructive item last.

Parts:

- `.atlas-row-actions` (td) — cell
- `.atlas-row-actions__trigger` (button) — trigger
- `.atlas-row-actions__menu` (div) — menu
- `.atlas-menu__item` (button) — item

Example: One trigger per row, destructive action last

```html
<div class="atlas-table-wrap" role="region" aria-labelledby="ra-cap" tabindex="0">
  <table class="atlas-table" data-size="sm">
    <caption class="atlas-table__caption" id="ra-cap">Scheduled transfers</caption>
    <thead><tr><th scope="col">Payee</th><th scope="col" data-align="end">Amount</th><th scope="col"><span class="atlas-visually-hidden">Actions</span></th></tr></thead>
    <tbody>
      <tr>
        <th scope="row">Layla Haddad</th>
        <td data-align="end">2,400.00 AED</td>
        <td class="atlas-row-actions">
          <button type="button" id="ra-t1" class="atlas-icon-button atlas-row-actions__trigger" data-variant="ghost" data-size="sm" aria-label="Actions for Layla Haddad" aria-haspopup="menu" aria-expanded="false" aria-controls="ra-m1" popovertarget="ra-m1"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" stroke-width="1.5"><circle cx="10" cy="4.5" r="1"/><circle cx="10" cy="10" r="1"/><circle cx="10" cy="15.5" r="1"/></svg></button>
          <div id="ra-m1" class="atlas-menu atlas-row-actions__menu" role="menu" popover="auto" aria-labelledby="ra-t1">
            <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="view">View details</button>
            <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="duplicate">Duplicate</button>
            <div class="atlas-menu__separator" role="separator"></div>
            <button type="button" class="atlas-menu__item" role="menuitem" data-variant="danger" data-atlas-value="cancel">Cancel transfer</button>
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row">Meridian Systems</th>
        <td data-align="end">18,400.00 AED</td>
        <td class="atlas-row-actions">
          <button type="button" id="ra-t2" class="atlas-icon-button atlas-row-actions__trigger" data-variant="ghost" data-size="sm" aria-label="Actions for Meridian Systems" aria-haspopup="menu" aria-expanded="false" aria-controls="ra-m2" popovertarget="ra-m2"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" stroke-width="1.5"><circle cx="10" cy="4.5" r="1"/><circle cx="10" cy="10" r="1"/><circle cx="10" cy="15.5" r="1"/></svg></button>
          <div id="ra-m2" class="atlas-menu atlas-row-actions__menu" role="menu" popover="auto" aria-labelledby="ra-t2">
            <button type="button" class="atlas-menu__item" role="menuitem" data-atlas-value="view">View details</button>
            <button type="button" class="atlas-menu__item" role="menuitem" aria-disabled="true">Download receipt</button>
            <div class="atlas-menu__separator" role="separator"></div>
            <button type="button" class="atlas-menu__item" role="menuitem" data-variant="danger" data-atlas-value="cancel">Cancel transfer</button>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## entity-option

The one row pattern for choosing a customer, an account, a card or a biller: a mark, a primary label and a reference.

Parts:

- `.atlas-entity-option` (li) — option
- `.atlas-entity-option__media` (span) — media
- `.atlas-entity-option__text` (span) — text
- `.atlas-entity-option__primary` (span) — primary
- `.atlas-entity-option__secondary` (span), optional — secondary

Example: Accounts to choose from, one selected

```html
<ul class="atlas-listbox" role="listbox" aria-label="Choose an account">
    <li class="atlas-listbox__option atlas-entity-option" role="option" aria-selected="true">
      <span class="atlas-entity-option__media" aria-hidden="true">OA</span>
      <span class="atlas-entity-option__text">
        <span class="atlas-entity-option__primary">Operating account</span>
        <span class="atlas-entity-option__secondary">AE07 0331 2345 6789 0123 456 · AED</span>
      </span>
    </li>
    <li class="atlas-listbox__option atlas-entity-option" role="option" aria-selected="false">
      <span class="atlas-entity-option__media" aria-hidden="true">SB</span>
      <span class="atlas-entity-option__text">
        <span class="atlas-entity-option__primary">Savings account</span>
        <span class="atlas-entity-option__secondary">AE07 0331 9876 5432 1098 765 · AED</span>
      </span>
    </li>
    <li class="atlas-listbox__option atlas-entity-option" role="option" aria-selected="false">
      <span class="atlas-entity-option__media" aria-hidden="true">FC</span>
      <span class="atlas-entity-option__text">
        <span class="atlas-entity-option__primary">Foreign currency account</span>
        <span class="atlas-entity-option__secondary">AE07 0331 4444 5555 6666 777 · USD</span>
      </span>
    </li>
  </ul>
```

## biller-row

An entity option for a biller: its logo or initials, its name and the reference the bank holds for it.

Parts:

- `.atlas-biller-row` (li) — option
- `.atlas-biller-row__logo` (span) — logo
- `.atlas-biller-row__name` (span) — name
- `.atlas-biller-row__reference` (span), optional — reference

Example: Three billers, one already chosen

```html
<ul class="atlas-listbox" role="listbox" aria-label="Choose a biller">
    <li class="atlas-listbox__option atlas-biller-row" role="option" aria-selected="true">
      <span class="atlas-biller-row__logo" aria-hidden="true">DEWA</span>
      <span class="atlas-biller-row__name">Dubai Electricity and Water Authority</span>
      <span class="atlas-biller-row__reference">DEWA-4471 0923</span>
    </li>
    <li class="atlas-listbox__option atlas-biller-row" role="option" aria-selected="false">
      <span class="atlas-biller-row__logo" aria-hidden="true">ETI</span>
      <span class="atlas-biller-row__name">Etisalat</span>
      <span class="atlas-biller-row__reference">ETI-7781 0045</span>
    </li>
    <li class="atlas-listbox__option atlas-biller-row" role="option" aria-selected="false">
      <span class="atlas-biller-row__logo" aria-hidden="true">ADDC</span>
      <span class="atlas-biller-row__name">Abu Dhabi Distribution Company</span>
      <span class="atlas-biller-row__reference">ADDC-2210 6634</span>
    </li>
  </ul>
```

## statement-row

One movement in a statement: the date in DD/MMM/YYYY, the description, the reference, the signed amount, the running balance and a status.

Parts:

- `.atlas-statement-row` (tr) — row
- `.atlas-statement-row__date` (td) — date
- `.atlas-statement-row__description` (td) — description
- `.atlas-statement-row__reference` (td), optional — reference
- `.atlas-statement-row__amount` (td) — amount
- `.atlas-statement-row__balance` (td), optional — balance
- `.atlas-statement-row__status` (td), optional — status

Example: A credit, a debit and a pending movement

```html
<div class="atlas-table-wrap" role="region" aria-labelledby="st-cap" tabindex="0">
    <table class="atlas-table" data-size="sm" data-responsive="stack" role="table">
      <caption class="atlas-table__caption" id="st-cap">Current account, 01 to 15 Dec 2026, in rupees</caption>
      <thead role="rowgroup"><tr role="row">
        <th scope="col" role="columnheader">Date</th>
        <th scope="col" role="columnheader">Description</th>
        <th scope="col" role="columnheader">Reference</th>
        <th scope="col" role="columnheader" data-align="end">Amount</th>
        <th scope="col" role="columnheader" data-align="end">Balance</th>
        <th scope="col" role="columnheader">Status</th>
      </tr></thead>
      <tbody role="rowgroup">
      <tr class="atlas-statement-row" data-direction="credit" role="row">
        <td class="atlas-statement-row__date" role="cell" data-label="Date"><time datetime="2026-12-15">15/Dec/2026</time></td>
        <td class="atlas-statement-row__description" role="cell" data-label="Description">Salary credit, Meridian Systems</td>
        <td class="atlas-statement-row__reference" role="cell" data-label="Reference">FT2621 5F7K2</td>
        <td class="atlas-statement-row__amount" role="cell" data-label="Amount" data-align="end">+ ₹1,84,500.00</td>
        <td class="atlas-statement-row__balance" role="cell" data-label="Balance" data-align="end">₹2,41,090.55</td>
        <td class="atlas-statement-row__status" role="cell" data-label="Status"><span class="atlas-badge" data-tone="success">Posted</span></td>
      </tr>
      <tr class="atlas-statement-row" data-direction="debit" role="row">
        <td class="atlas-statement-row__date" role="cell" data-label="Date"><time datetime="2026-12-14">14/Dec/2026</time></td>
        <td class="atlas-statement-row__description" role="cell" data-label="Description">Transfer to Layla Haddad</td>
        <td class="atlas-statement-row__reference" role="cell" data-label="Reference">FT2604 8823A</td>
        <td class="atlas-statement-row__amount" role="cell" data-label="Amount" data-align="end">− ₹24,000.00</td>
        <td class="atlas-statement-row__balance" role="cell" data-label="Balance" data-align="end">₹56,590.55</td>
        <td class="atlas-statement-row__status" role="cell" data-label="Status"><span class="atlas-badge" data-tone="success">Posted</span></td>
      </tr>
      <tr class="atlas-statement-row" data-direction="debit" role="row">
        <td class="atlas-statement-row__date" role="cell" data-label="Date"><time datetime="2026-12-14">14/Dec/2026</time></td>
        <td class="atlas-statement-row__description" role="cell" data-label="Description">Card payment, Carrefour</td>
        <td class="atlas-statement-row__reference" role="cell" data-label="Reference">POS 4471</td>
        <td class="atlas-statement-row__amount" role="cell" data-label="Amount" data-align="end">− ₹3,120.40</td>
        <td class="atlas-statement-row__balance" role="cell" data-label="Balance" data-align="end">₹80,590.55</td>
        <td class="atlas-statement-row__status" role="cell" data-label="Status"><span class="atlas-badge" data-tone="warning">Pending</span></td>
      </tr>
      </tbody>
    </table>
  </div>
```

## utility-bar

Slim top strip above the navbar for a phone or email and a short note, on the inverse surface.

Parts:

- `.atlas-utility-bar` (div) — root
- `.atlas-utility-bar__inner` (div) — inner
- `.atlas-utility-bar__note` (p), optional — note
- `.atlas-utility-bar__links` (div), optional — links
- `.atlas-utility-bar__link` (a), optional — link

Example: Phone, email and a short note

```html
<div class="atlas-utility-bar">
  <div class="atlas-utility-bar__inner">
    <p class="atlas-utility-bar__note">Support 24/7 for personal and business accounts</p>
    <div class="atlas-utility-bar__links">
      <a class="atlas-utility-bar__link" href="tel:+912261602000"><bdi>+91 22 6160 2000</bdi></a>
      <a class="atlas-utility-bar__link" href="mailto:care@atlasbank.in">care@atlasbank.in</a>
    </div>
  </div>
</div>
```

## cta-band

Full-width call-to-action band with a heading, one line of text and two actions on the inverse surface.

Parts:

- `.atlas-cta-band` (section) — root
- `.atlas-cta-band__inner` (div) — inner
- `.atlas-cta-band__content` (div), optional — content
- `.atlas-cta-band__title` (h2) — title
- `.atlas-cta-band__text` (p), optional — text
- `.atlas-cta-band__actions` (div) — actions

Example: Heading, one line and two actions

```html
<section class="atlas-cta-band" aria-labelledby="cta-en-title">
  <div class="atlas-cta-band__inner">
    <div class="atlas-cta-band__content">
      <h2 class="atlas-cta-band__title" id="cta-en-title">Ready to open your account?</h2>
      <p class="atlas-cta-band__text">Apply in minutes with your phone and ID; no branch visit needed.</p>
    </div>
    <div class="atlas-cta-band__actions">
      <button type="button" class="atlas-button" data-variant="inverse">Open an account</button>
      <button type="button" class="atlas-button" data-variant="ghost-inverse">Talk to us</button>
    </div>
  </div>
</section>
```

## hero

Page hero with an overline, an h1, a lead paragraph, two actions and an optional metrics slot.

Parts:

- `.atlas-hero` (section) — root
- `.atlas-hero__inner` (div) — inner
- `.atlas-hero__content` (div) — content
- `.atlas-hero__overline` (p), optional — overline
- `.atlas-hero__title` (h1) — title
- `.atlas-hero__lead` (p), optional — lead
- `.atlas-hero__actions` (div) — actions
- `.atlas-hero__metrics` (div), optional — metrics
- `.atlas-hero__metric` (div), optional — metric
- `.atlas-hero__metric-value` (span), optional — metric-value
- `.atlas-hero__metric-label` (span), optional — metric-label

Example: Overline, h1, lead, two actions and metrics

```html
<section class="atlas-hero" aria-labelledby="hero-en-title">
  <div class="atlas-hero__inner">
    <div class="atlas-hero__content">
      <p class="atlas-hero__overline">Business banking</p>
      <h1 class="atlas-hero__title" id="hero-en-title">Banking that moves as fast as your business</h1>
      <p class="atlas-hero__lead">One account for payments, cards and lending, with the controls your team needs from day one.</p>
      <div class="atlas-hero__actions">
        <button type="button" class="atlas-button" data-variant="primary">Open an account</button>
        <button type="button" class="atlas-button" data-variant="secondary">Book a demo</button>
      </div>
    </div>
    <div class="atlas-hero__metrics">
      <div class="atlas-hero__metric">
        <span class="atlas-hero__metric-value">2.4M</span>
        <span class="atlas-hero__metric-label">Businesses served</span>
      </div>
      <div class="atlas-hero__metric">
        <span class="atlas-hero__metric-value">99.99%</span>
        <span class="atlas-hero__metric-label">Payment uptime</span>
      </div>
      <div class="atlas-hero__metric">
        <span class="atlas-hero__metric-value">24/7</span>
        <span class="atlas-hero__metric-label">Support hours</span>
      </div>
    </div>
  </div>
</section>
```

## Class index

Every `atlas-` class that exists in the stylesheet, sorted. A class outside this list does not exist.

```
atlas-accordion atlas-accordion__item atlas-accordion__panel atlas-accordion__summary atlas-accordion__title atlas-affix atlas-affix__control atlas-affix__item atlas-alert atlas-alert-dialog atlas-alert-dialog__description atlas-alert-dialog__footer atlas-alert-dialog__icon atlas-alert-dialog__title atlas-alert__actions atlas-alert__body atlas-alert__dismiss atlas-alert__icon atlas-alert__text atlas-alert__title atlas-amount atlas-amount__currency atlas-amount__mask atlas-amount__sign atlas-amount__toggle atlas-amount__trend atlas-amount__value atlas-avatar atlas-avatar-group atlas-avatar-group__more atlas-avatar__initials atlas-badge atlas-badge__icon atlas-balance atlas-banner atlas-banner__actions atlas-banner__dismiss atlas-banner__icon atlas-banner__text atlas-bg-accent-subtle atlas-bg-brand-subtle atlas-bg-canvas atlas-bg-inverse atlas-bg-raised atlas-bg-selected atlas-bg-sunken atlas-bg-surface atlas-biller-row atlas-biller-row__logo atlas-biller-row__name atlas-biller-row__reference atlas-border atlas-border-subtle atlas-bottom-nav atlas-bottom-nav__badge atlas-bottom-nav__icon atlas-bottom-nav__item atlas-bottom-nav__label atlas-bottom-nav__list atlas-bottom-sheet atlas-bottom-sheet__body atlas-bottom-sheet__close atlas-bottom-sheet__footer atlas-bottom-sheet__handle atlas-bottom-sheet__header atlas-bottom-sheet__title atlas-box atlas-breadcrumb atlas-breadcrumb__item atlas-breadcrumb__link atlas-breadcrumb__list atlas-break-word atlas-button atlas-button-group atlas-button__icon atlas-calendar atlas-calendar__action atlas-calendar__cell atlas-calendar__day atlas-calendar__footer atlas-calendar__grid atlas-calendar__header atlas-calendar__live atlas-calendar__month atlas-calendar__months atlas-calendar__nav atlas-calendar__nav-gap atlas-calendar__title atlas-captcha atlas-captcha__challenge atlas-captcha__label atlas-captcha__refresh atlas-captcha__row atlas-captcha__status atlas-card atlas-card__actions atlas-card__body atlas-card__content atlas-card__footer atlas-card__header atlas-card__media atlas-card__subtitle atlas-card__title atlas-carousel atlas-carousel__button atlas-carousel__buttons atlas-carousel__controls atlas-carousel__slide atlas-carousel__status atlas-carousel__viewport atlas-center atlas-chart-frame atlas-chart-frame__area atlas-chart-frame__axis atlas-chart-frame__bar atlas-chart-frame__data atlas-chart-frame__desc atlas-chart-frame__grid atlas-chart-frame__header atlas-chart-frame__label atlas-chart-frame__legend atlas-chart-frame__legend-item atlas-chart-frame__line atlas-chart-frame__plot atlas-chart-frame__point atlas-chart-frame__slice atlas-chart-frame__swatch atlas-chart-frame__tick atlas-chart-frame__title atlas-checkbox atlas-checkbox__hint atlas-checkbox__input atlas-checkbox__label atlas-clamp-2 atlas-clamp-3 atlas-cluster atlas-coachmark atlas-coachmark__actions atlas-coachmark__arrow atlas-coachmark__body atlas-coachmark__step atlas-coachmark__title atlas-code atlas-code-block atlas-code-block__copy atlas-code-block__header atlas-code-block__lang atlas-code-block__pre atlas-code-block__status atlas-code-block__tools atlas-color-accent atlas-color-brand atlas-color-danger atlas-color-disabled atlas-color-info atlas-color-inverse atlas-color-link atlas-color-picker atlas-color-picker__alpha atlas-color-picker__area atlas-color-picker__channels atlas-color-picker__eyedropper atlas-color-picker__fields atlas-color-picker__hex atlas-color-picker__hue atlas-color-picker__input atlas-color-picker__label atlas-color-picker__preview atlas-color-picker__row atlas-color-picker__swatch atlas-color-picker__swatches atlas-color-picker__thumb atlas-color-primary atlas-color-secondary atlas-color-success atlas-color-tertiary atlas-color-warning atlas-columns atlas-combobox__chip atlas-combobox__chip-remove atlas-combobox__chips atlas-combobox__control atlas-combobox__empty atlas-combobox__input atlas-combobox__listbox atlas-combobox__option atlas-combobox__toggle atlas-command-palette atlas-command-palette__close atlas-command-palette__description atlas-command-palette__empty atlas-command-palette__footer atlas-command-palette__group atlas-command-palette__group-label atlas-command-palette__hint atlas-command-palette__icon atlas-command-palette__input atlas-command-palette__item atlas-command-palette__item-icon atlas-command-palette__label atlas-command-palette__list atlas-command-palette__search atlas-command-palette__shortcut atlas-command-palette__text atlas-container atlas-context-menu atlas-context-menu__hint atlas-context-region atlas-copy-button atlas-copy-button__icon atlas-copy-button__label atlas-count atlas-country-select__dial atlas-country-select__flag atlas-country-select__name atlas-cover atlas-cta-band atlas-cta-band__actions atlas-cta-band__content atlas-cta-band__inner atlas-cta-band__text atlas-cta-band__title atlas-data-grid__editor atlas-data-grid__resize-btn atlas-data-grid__resize-buttons atlas-data-grid__resizer atlas-data-grid__select-cell atlas-date-picker__action atlas-date-picker__control atlas-date-picker__day atlas-date-picker__footer atlas-date-picker__grid atlas-date-picker__header atlas-date-picker__input atlas-date-picker__nav atlas-date-picker__popup atlas-date-picker__sep atlas-date-picker__title atlas-date-picker__toggle atlas-date-range atlas-date-range__body atlas-date-range__calendars atlas-date-range__clear atlas-date-range__grids atlas-date-range__output atlas-date-range__preset atlas-date-range__presets atlas-date-range__summary atlas-datetime atlas-datetime__field atlas-datetime__fields atlas-datetime__label atlas-datetime__zone atlas-description-list atlas-description-list__desc atlas-description-list__group atlas-description-list__term atlas-dialog atlas-dialog__body atlas-dialog__close atlas-dialog__footer atlas-dialog__header atlas-dialog__title atlas-disclosure atlas-disclosure__content atlas-disclosure__summary atlas-disclosure__trigger atlas-divider atlas-divider__label atlas-dl atlas-dl__desc atlas-dl__group atlas-dl__term atlas-drawer atlas-drawer__body atlas-drawer__close atlas-drawer__footer atlas-drawer__header atlas-drawer__title atlas-duration-input atlas-duration-input__control atlas-duration-input__field atlas-duration-input__fields atlas-duration-input__label atlas-duration-input__total atlas-duration-input__unit atlas-elevation-0 atlas-elevation-1 atlas-elevation-2 atlas-elevation-3 atlas-elevation-4 atlas-elevation-5 atlas-empty-state atlas-empty-state__actions atlas-empty-state__description atlas-empty-state__icon atlas-empty-state__illustration atlas-empty-state__title atlas-entity-option atlas-entity-option__media atlas-entity-option__primary atlas-entity-option__secondary atlas-entity-option__text atlas-error-summary atlas-error-summary__link atlas-error-summary__list atlas-error-summary__title atlas-export-menu atlas-export-menu__caret atlas-export-menu__description atlas-export-menu__format atlas-export-menu__item atlas-export-menu__menu atlas-export-menu__text atlas-export-menu__trigger atlas-fab atlas-fab__icon atlas-fab__label atlas-field atlas-field__control atlas-field__counter atlas-field__error atlas-field__group atlas-field__hint atlas-field__label atlas-field__required atlas-figure atlas-figure__caption atlas-figure__media atlas-file-upload atlas-file-upload__error atlas-file-upload__icon atlas-file-upload__input atlas-file-upload__instructions atlas-file-upload__item atlas-file-upload__list atlas-file-upload__meta atlas-file-upload__name atlas-file-upload__remove atlas-file-upload__state atlas-file-upload__type atlas-file-upload__zone atlas-filter-bar atlas-filter-bar__add atlas-filter-bar__chip atlas-filter-bar__clear atlas-filter-bar__empty atlas-filter-bar__list atlas-flip-rtl atlas-footer atlas-footer__inner atlas-footer__legal atlas-footer__links atlas-form atlas-frame atlas-grid atlas-grow atlas-hero atlas-hero__actions atlas-hero__content atlas-hero__inner atlas-hero__lead atlas-hero__metric atlas-hero__metric-label atlas-hero__metric-value atlas-hero__metrics atlas-hero__overline atlas-hero__title atlas-hidden atlas-hover-card atlas-hover-card__body atlas-hover-card__footer atlas-hover-card__header atlas-hover-card__meta atlas-hover-card__subtitle atlas-hover-card__title atlas-icon-button atlas-icon-button__icon atlas-image-crisp atlas-inline-edit atlas-inline-edit__cancel atlas-inline-edit__display atlas-inline-edit__editor atlas-inline-edit__icon atlas-inline-edit__input atlas-inline-edit__label atlas-inline-edit__save atlas-inline-edit__value atlas-inline-edit__view atlas-isolate atlas-kbd atlas-kbd-group atlas-kbd-group__sep atlas-kbd__sym atlas-lightbox atlas-lightbox-gallery atlas-lightbox__bar atlas-lightbox__button atlas-lightbox__caption atlas-lightbox__counter atlas-lightbox__figure atlas-lightbox__image atlas-lightbox__message atlas-lightbox__nav atlas-lightbox__stage atlas-lightbox__thumb atlas-lightbox__tools atlas-lightbox__zoom-level atlas-limit-bar atlas-limit-bar__header atlas-limit-bar__label atlas-limit-bar__remaining atlas-limit-bar__track atlas-limit-bar__used atlas-limit-bar__value atlas-link atlas-link__icon atlas-list atlas-list__end atlas-list__item atlas-list__link atlas-list__main atlas-list__meta atlas-list__title atlas-listbox atlas-listbox__group-label atlas-listbox__option atlas-listbox__option-hint atlas-load-more atlas-load-more__status atlas-ltr atlas-masked-input atlas-media atlas-media__caption atlas-media__fallback atlas-media__frame atlas-media__transcript atlas-menu atlas-menu__check atlas-menu__group-label atlas-menu__item atlas-menu__label atlas-menu__separator atlas-menu__shortcut atlas-menubar atlas-menubar__item atlas-menubar__separator atlas-menubar__spacer atlas-meter atlas-meter__bar atlas-meter__header atlas-meter__label atlas-meter__status atlas-meter__value atlas-min-w-0 atlas-nav-rail atlas-nav-rail__badge atlas-nav-rail__heading atlas-nav-rail__icon atlas-nav-rail__item atlas-nav-rail__label atlas-nav-rail__list atlas-nav-rail__list--end atlas-nav-rail__toggle atlas-navbar atlas-navbar__actions atlas-navbar__brand atlas-navbar__drawer atlas-navbar__drawer-link atlas-navbar__drawer-list atlas-navbar__drawer-sub atlas-navbar__drawer-sublabel atlas-navbar__drawer-sublink atlas-navbar__drawer-trigger atlas-navbar__inner atlas-navbar__item atlas-navbar__link atlas-navbar__list atlas-navbar__megamenu atlas-navbar__megamenu-all atlas-navbar__megamenu-desc atlas-navbar__megamenu-footer atlas-navbar__megamenu-grid atlas-navbar__megamenu-heading atlas-navbar__megamenu-item atlas-navbar__megamenu-list atlas-navbar__megamenu-title atlas-navbar__nav atlas-navbar__submenu atlas-navbar__toggle atlas-notification-list atlas-notification-list__count atlas-notification-list__items atlas-notification-row atlas-notification-row__body atlas-notification-row__icon atlas-notification-row__text atlas-notification-row__time atlas-notification-row__title atlas-nowrap atlas-number-field atlas-number-field__input atlas-number-field__step atlas-number-field__unit atlas-object-bottom atlas-object-contain atlas-object-cover atlas-object-top atlas-page-header atlas-page-header__actions atlas-page-header__breadcrumb atlas-page-header__description atlas-page-header__eyebrow atlas-page-header__title atlas-pagination atlas-pagination__ellipsis atlas-pagination__link atlas-pagination__list atlas-passkey-button__action atlas-passkey-button__fallback atlas-passkey-button__icon atlas-passkey-button__status atlas-password-field atlas-password-field__input atlas-password-field__toggle atlas-pin-input atlas-pin-input__cell atlas-pin-input__digit atlas-pin-input__frame atlas-pin-input__input atlas-popover atlas-popover__body atlas-popover__title atlas-pretty atlas-progress atlas-progress-circle atlas-progress-circle__fill atlas-progress-circle__label atlas-progress-circle__svg atlas-progress-circle__track atlas-progress__bar atlas-progress__fill atlas-progress__header atlas-progress__label atlas-progress__value atlas-prose atlas-quote atlas-quote__caption atlas-quote__text atlas-radio-group atlas-radio-group__hint atlas-radio-group__input atlas-radio-group__item atlas-radio-group__label atlas-radio-group__legend atlas-radius-2xl atlas-radius-full atlas-radius-lg atlas-radius-md atlas-radius-none atlas-radius-sm atlas-radius-xl atlas-radius-xs atlas-range-slider atlas-range-slider__control atlas-range-slider__fill atlas-range-slider__header atlas-range-slider__input atlas-range-slider__label atlas-range-slider__output atlas-range-slider__thumb atlas-range-slider__tick atlas-range-slider__ticks atlas-range-slider__track atlas-rating atlas-rating__fill atlas-rating__glyph atlas-rating__input atlas-rating__item atlas-rating__label atlas-rating__solid atlas-row-actions atlas-row-actions__menu atlas-row-actions__trigger atlas-scroll-contain atlas-scroll-fade atlas-search-field atlas-search-field__clear atlas-search-field__icon atlas-search-field__input atlas-section atlas-section__desc atlas-section__head atlas-section__title atlas-segmented atlas-segmented__icon atlas-segmented__input atlas-segmented__item atlas-segmented__label atlas-segmented__legend atlas-select atlas-select-all atlas-select-none atlas-select-wrap atlas-select__meta atlas-show-more atlas-show-more__excerpt atlas-show-more__label atlas-show-more__label-closed atlas-show-more__label-open atlas-show-more__more atlas-show-more__summary atlas-shrink-0 atlas-sidebar-layout atlas-sidenav atlas-sidenav__collapse atlas-sidenav__group-toggle atlas-sidenav__heading atlas-sidenav__icon atlas-sidenav__label atlas-sidenav__link atlas-sidenav__list atlas-skeleton atlas-skeleton__block atlas-skip-link atlas-slider atlas-slider__control atlas-slider__header atlas-slider__input atlas-slider__label atlas-slider__number atlas-slider__numbers atlas-slider__output atlas-slider__rail atlas-slider__ticks atlas-small-caps atlas-snap-block atlas-snap-inline atlas-snap-start atlas-sparkline atlas-sparkline__area atlas-sparkline__bar atlas-sparkline__baseline atlas-sparkline__caption atlas-sparkline__end atlas-sparkline__line atlas-sparkline__svg atlas-sparkline__table atlas-spinner atlas-split-button atlas-split-button__action atlas-split-button__toggle atlas-split-pane atlas-split-pane__pane atlas-split-pane__separator atlas-sr-only atlas-stack atlas-stat atlas-stat__delta atlas-stat__delta-icon atlas-stat__label atlas-stat__unit atlas-stat__value atlas-statement-row atlas-statement-row__amount atlas-statement-row__balance atlas-statement-row__date atlas-statement-row__description atlas-statement-row__reference atlas-statement-row__status atlas-stepper atlas-stepper__hint atlas-stepper__label atlas-stepper__link atlas-stepper__marker atlas-stepper__step atlas-switch atlas-switch__input atlas-switch__label atlas-switch__state atlas-switcher atlas-table atlas-table-wrap atlas-table__caption atlas-table__empty atlas-table__sort atlas-table__sort-icon atlas-tabs atlas-tabs__list atlas-tabs__panel atlas-tabs__tab atlas-tabular atlas-tag atlas-tag-group atlas-tag-input atlas-tag-input__chip atlas-tag-input__chips atlas-tag-input__empty atlas-tag-input__input atlas-tag-input__option atlas-tag-input__remove atlas-tag-input__suggestions atlas-tag-input__text atlas-tag__label atlas-tag__remove atlas-text-center atlas-text-end atlas-text-field atlas-text-start atlas-text-upright atlas-textarea atlas-time-picker atlas-time-picker__input atlas-time-picker__list atlas-time-picker__option atlas-time-picker__toggle atlas-timeline atlas-timeline__body atlas-timeline__content atlas-timeline__item atlas-timeline__marker atlas-timeline__time atlas-timeline__title atlas-toast atlas-toast-region atlas-toast__action atlas-toast__body atlas-toast__dismiss atlas-toast__icon atlas-toast__message atlas-toast__title atlas-toc atlas-toc__details atlas-toc__link atlas-toc__list atlas-toc__summary atlas-toc__title atlas-toggle-button atlas-toggle-button__icon atlas-toggletip atlas-toggletip__content atlas-toggletip__trigger atlas-toolbar atlas-toolbar__button atlas-toolbar__group atlas-toolbar__separator atlas-tooltip atlas-tour atlas-tour__body atlas-tour__card atlas-tour__count atlas-tour__dot atlas-tour__dots atlas-tour__footer atlas-tour__progress atlas-tour__scrim atlas-tour__spotlight atlas-tour__step atlas-tour__title atlas-transfer-list atlas-transfer-list__actions atlas-transfer-list__count atlas-transfer-list__header atlas-transfer-list__list atlas-transfer-list__option atlas-transfer-list__panel atlas-transfer-list__title atlas-tree atlas-tree__icon atlas-tree__label atlas-tree__row atlas-tree__toggle atlas-truncate atlas-type-badge atlas-type-body atlas-type-body-lg atlas-type-body-sm atlas-type-button atlas-type-button-sm atlas-type-caption atlas-type-code atlas-type-code-lg atlas-type-display atlas-type-h1 atlas-type-h2 atlas-type-h3 atlas-type-h4 atlas-type-h5 atlas-type-h6 atlas-type-helper atlas-type-input atlas-type-label atlas-type-label-lg atlas-type-legal atlas-type-link atlas-type-overline atlas-type-quote atlas-type-stat atlas-type-tab atlas-type-tooltip atlas-utility-bar atlas-utility-bar__inner atlas-utility-bar__link atlas-utility-bar__links atlas-utility-bar__note atlas-visually-hidden atlas-w-full atlas-writing-vertical
```
