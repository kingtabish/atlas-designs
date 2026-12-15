// ==========================================================================
// Component: country-select (Atlas.forms)
// ==========================================================================
// atlas-country-select: Custom Element, light DOM. A country picker built ON the combobox, not beside
// it: it is AtlasCombobox with its options filled from Atlas.region.countries(), and two overridden
// hooks (_matches, _renderOption) that add the codes and the flag. Keyboard, announcements, the popup,
// the form value and every state come from the combobox unchanged.
//
// <atlas-country-select name="country"></atlas-country-select>
// <atlas-country-select dial name="dial"></atlas-country-select>    the value is the dialling code, +91
//
// The list is the build's atlas:countries data, bundled inside atlas.js, so 249 countries need no
// fetch, no markup and no network. Flags are the regional-indicator emoji pair made from the two
// letters of the code: no image files, no licence, and the code is the flag's accessible text.

// The regional-indicator pair for an alpha-2 code: IN becomes the two flag glyphs. The platform's own
// font paints them, and a system without flag glyphs shows IN instead, which still reads.
function countryFlag(code) {
  if (typeof code !== 'string' || !/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}

/** The rows the picker offers: every country in the list, or one row per dialling code. */
function countryOptions(dialMode) {
  const all = regionApi.countries();
  if (!dialMode) {
    return all.map((c) => ({
      country: c,
      value: c.code,
      label: `${countryFlag(c.code)} ${c.name}${c.dial ? ` ${c.dial}` : ''}`,
      title: c.name,
      dial: c.dial || '',
    }));
  }
  // A dialling-code field posts the code, so one row per code. +1 covers 25 countries, and no single
  // flag or name is true for all of them, so those rows carry neither.
  const byDial = new Map();
  for (const c of all) {
    if (!c.dial) continue;
    const seen = byDial.get(c.dial);
    if (seen) seen.push(c);
    else byDial.set(c.dial, [c]);
  }
  return [...byDial].map(([dial, list]) => ({
    country: list[0],
    countries: list,
    value: dial,
    label: list.length === 1 ? `${countryFlag(list[0].code)} ${dial}` : dial,
    title: list.length === 1 ? list[0].name : `${list.length} countries`,
    dial,
  }));
}

class AtlasCountrySelect extends AtlasCombobox {
  /** The chosen country, or the first of the countries that share the chosen dialling code. */
  get country() {
    const option = this._optionFor(this.value);
    return option ? option.country : null;
  }

  /** The dialling code of the chosen entry: '+91'. '' when nothing is chosen. */
  get dial() {
    const option = this._optionFor(this.value);
    return option ? option.dial : '';
  }

  /** True when the element is a dialling-code field rather than a country field. */
  get dialOnly() { return this.hasAttribute('dial'); }

  _optionFor(value) {
    return this._countryIndex ? this._countryIndex.get(String(value || '')) : null;
  }

  connectedCallback() {
    // The input and the option list go in before the combobox builds, so it reads its options the
    // ordinary way (an input with a datalist) and every combobox path works untouched.
    if (!this._countryPrepared) {
      this._countryPrepared = true;
      this._prepare();
    }
    super.connectedCallback();
  }

  _prepare() {
    const mode = this.dialOnly;

    // The input first, so a label, a placeholder, `required` and the ARIA state land on the real
    // control before the combobox takes it over.
    let input = this.querySelector('input:not([type="hidden"])');
    if (!input) {
      input = document.createElement('input');
      input.type = 'text';
      this.appendChild(input);
    }
    if (!input.id) input.id = uid('atlas-country-select-input');
    if (!input.hasAttribute('placeholder')) input.setAttribute('placeholder', this._labelFor('placeholder'));
    for (const attr of ['aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid', 'required']) {
      const value = this.getAttribute(attr);
      if (value !== null && !input.hasAttribute(attr)) input.setAttribute(attr, value);
    }
    if (!input.hasAttribute('aria-label') && !input.hasAttribute('aria-labelledby')) {
      input.setAttribute('aria-label', this._labelFor('field'));
    }

    const list = document.createElement('datalist');
    list.id = uid('atlas-country-select-list');
    this._countryIndex = new Map();
    // The search text is normalised once, here, so a keystroke never re-normalises 249 names.
    const search = new Map();
    for (const option of countryOptions(mode)) {
      const el = document.createElement('option');
      el.value = option.value;
      el.label = option.label;
      list.appendChild(el);
      this._countryIndex.set(option.value, option);
      search.set(option.value, {
        names: strip((option.countries || [option.country]).map((c) => `${c.name} ${c.code} ${c.alpha3}`).join(' ')),
        dial: option.dial.replace(/\D/g, ''),
      });
    }
    this._countrySearch = search;
    this.appendChild(list);

    // The count it announces, and the words for an empty result, in place of the combobox's generic
    // "results"; the combobox reads them from the nearest ancestor, which is this element.
    for (const key of ['results-one', 'results-other', 'no-results']) {
      if (!this.hasAttribute(`data-atlas-label-${key}`)) this.setAttribute(`data-atlas-label-${key}`, this._labelFor(key));
    }
  }

  // One place for this component's words: data-atlas-label-* on the element, else the English here.
  _labelFor(key) {
    const table = {
      placeholder: 'Search a country, a code or a dialling code',
      field: 'Country',
      'results-one': '{n} country',
      'results-other': '{n} countries',
      'no-results': 'No country found',
    };
    return label$2(this, key, table[key] || '');
  }

  // Search by name, alpha-2, alpha-3 or dialling code. A query of digits, with or without the plus, is
  // a dialling code and matches from its start, so 91 finds India; anything else matches the name and
  // the codes, accent-insensitively (Sao finds São Tomé).
  _matches(option, query) {
    const entry = this._countrySearch ? this._countrySearch.get(option.value) : null;
    if (!entry) return super._matches(option, query);
    const digits = query.replace(/[\s+()\-.]/g, '');
    if (/^\d+$/.test(digits)) return entry.dial.indexOf(digits) === 0;
    return entry.names.indexOf(query) !== -1;
  }

  // One row: the flag (its accessible text is the two-letter code), the name, then the dialling code.
  _renderOption(row, option) {
    const entry = this._countryIndex ? this._countryIndex.get(option.value) : null;
    if (!entry) {
      row.textContent = option.label;
      return;
    }
    const flag = document.createElement('span');
    flag.className = 'atlas-country-select__flag';
    flag.textContent = countryFlag(entry.country.code);
    // A reader would otherwise spell out two regional-indicator letters: give the flag the code.
    flag.setAttribute('role', 'img');
    flag.setAttribute('aria-label', entry.country.code);
    // 25 countries share +1: one flag there would name one of them and be wrong about the others.
    if (entry.countries && entry.countries.length > 1) flag.hidden = true;
    const name = document.createElement('span');
    name.className = 'atlas-country-select__name';
    name.textContent = entry.title;
    const dial = document.createElement('span');
    dial.className = 'atlas-country-select__dial';
    dial.textContent = entry.dial;
    row.replaceChildren(flag, name, dial);
  }
}

function define$5(tag = 'atlas-country-select') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AtlasCountrySelect);
}
