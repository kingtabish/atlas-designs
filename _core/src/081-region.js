// ==========================================================================
// Region: country profiles (Atlas.region, data from _core/regions)
// ==========================================================================
// Every country-specific fact a banking screen needs lives in _core/regions/<code>.json as data,
// never in a component: currency and decimals, digit grouping, the calendar, the mobile number,
// identity documents with their check digits, the IBAN, payment rails and address order.
//
// The build reads those files, checks them against Atlas.format, and writes them between the
// atlas:regions markers below, so the profiles ship inside atlas.js and a page opened from file://
// needs no fetch. The JSON is the only copy: do not repeat a profile here as a literal.
//
// Atlas.region.get(code)     the profile, frozen, or null for an unknown code
// Atlas.region.list()        the market codes, sorted
// Atlas.region.match(value)  the best profile for a phone number, IBAN, identity number, locale or
//                            currency code: null when nothing fits or two markets fit equally well
// Atlas.region.format(kind, value, code)   delegates to Atlas.format, then to the profile's mask
// Atlas.region.validate(kind, value, code) { ok, reason }; never throws
//
// Alongside the nine profiles sit every country ISO 3166-1 defines, as data rather than markup:
// _core/regions/countries.json carries the alpha-2, alpha-3, numeric, English name, country calling
// code and trunk prefix of each, and the build writes it between the atlas:countries markers below.
// A picker reads it here rather than shipping 249 <option>s or fetching a list.
//
// Atlas.region.countries()   every country, frozen, in the file's order (alpha-2)
// Atlas.region.country(code) one of them, or null
// Atlas.region.dial(code)    the calling code for any country, profile or not, '' when unknown
// Atlas.region.byDial(value) the countries a dialling code belongs to: several share one (+1), and
//                            a full international number answers the country it fits
//
// The first-level subdivisions of every market sit beside the countries, one file per market in
// _core/regions/states/<code>.json: a stable code (ISO 3166-2 where the standard defines one), the
// English name, the name in the market's own language, the parent country and the kind of
// subdivision. The build checks the count, the uniqueness and the parentage, and writes them between
// the atlas:states markers below, so an address form reads them here instead of hardcoding a list.
// Second-level districts are out of scope: a market's file holds the level its national system and
// ISO 3166-2 both define, and says so in its own "districts" note.
//
// Atlas.region.states(code)         one market's subdivisions, frozen, in the file's order
// Atlas.region.state(code, subdiv)  one of them by code ('AE-DU'), name or local name, or null

const REGION_DATA = /* atlas:regions:start */{}/* atlas:regions:end */;
const COUNTRY_DATA = /* atlas:countries:start */[]/* atlas:countries:end */;
const STATE_DATA = /* atlas:states:start */{}/* atlas:states:end */;
const REGION_CODES = Object.keys(REGION_DATA).sort();
const REGION_PATTERNS = new Map();

// One profile is shared by every screen on the page, so freeze it (and everything under it) once.
function regionFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.getOwnPropertyNames(value).forEach((key) => regionFreeze(value[key]));
  return Object.freeze(value);
}
REGION_CODES.forEach((code) => regionFreeze(REGION_DATA[code]));

// A compiled pattern, kept beside the frozen data rather than on it.
function regionPattern(where, pattern) {
  if (typeof pattern !== 'string' || !pattern) return null;
  const cached = REGION_PATTERNS.get(where);
  if (cached && cached.source === pattern) return cached.re;
  try {
    const re = new RegExp(pattern);
    REGION_PATTERNS.set(where, { source: pattern, re });
    return re;
  } catch (e) {
    return null;
  }
}

// The country list, indexed once: by code, and by dialling code in the order the file lists them.
const COUNTRY_BY_CODE = new Map();
const COUNTRY_BY_DIAL = new Map();
let COUNTRY_LONGEST_DIAL = 0;
COUNTRY_DATA.forEach((c) => {
  regionFreeze(c);
  COUNTRY_BY_CODE.set(c.code, c);
  if (typeof c.dial !== 'string' || !c.dial) return;
  const list = COUNTRY_BY_DIAL.get(c.dial);
  if (list) list.push(c);
  else COUNTRY_BY_DIAL.set(c.dial, [c]);
  if (c.dial.length > COUNTRY_LONGEST_DIAL) COUNTRY_LONGEST_DIAL = c.dial.length;
});
regionFreeze(COUNTRY_DATA);

// The subdivisions, frozen once with the profiles they belong to.
const STATE_CODES = Object.keys(STATE_DATA).sort();
STATE_CODES.forEach((code) => {
  const list = Array.isArray(STATE_DATA[code]) ? STATE_DATA[code] : [];
  list.forEach((subdivision) => regionFreeze(subdivision));
  regionFreeze(list);
});
regionFreeze(STATE_DATA);

// A code in canonical form: 'ae', ' AE ' and 'Ae' all give 'AE'. '' when the profile is unknown.
function regionCode(code) {
  if (typeof code !== 'string') return '';
  const key = code.trim().toUpperCase();
  return key.length === 2 && REGION_DATA[key] ? key : '';
}

// The digits of a typed phone number, with the usual spaces, dashes, dots and brackets removed.
function regionDigits(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\s\u00a0\u202f().\u2010-\u2015-]/g, '');
}

// An identifier as the patterns see it: spaces and dashes dropped, letters upper case. Nothing else
// is removed, so a stray letter fails the pattern instead of disappearing.
function regionId(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\s\u00a0\u202f-]/g, '').toUpperCase();
}

// The national significant number: an international form loses its dial code, and a leading trunk 0
// is dropped, so '+971 50 123 4567', '00971501234567' and '0501234567' all become '501234567'.
function regionNational(value, profile) {
  let digits = regionDigits(value);
  if (!digits) return '';
  const dial = profile && typeof profile.dial === 'string' ? profile.dial.replace(/\D/g, '') : '';
  if (digits.indexOf('+') === 0) digits = digits.slice(1);
  else if (digits.indexOf('00') === 0) digits = digits.slice(2);
  if (dial && digits.indexOf(dial) === 0 && digits.length > dial.length) digits = digits.slice(dial.length);
  if (digits.length > 1 && digits.charAt(0) === '0') digits = digits.slice(1);
  return digits;
}

// The identity document a kind names ('emirates-id' and 'emiratesId' are the same document).
function regionDoc(profile, kind) {
  if (!profile || !Array.isArray(profile.identity) || typeof kind !== 'string') return null;
  const want = kind.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  if (!want) return null;
  for (const doc of profile.identity) {
    if (String(doc.key).replace(/[^A-Za-z0-9]/g, '').toLowerCase() === want) return doc;
  }
  return null;
}

// A display mask filled from the value: '#' and '9' take a digit, 'A' a letter, 'X' either, anything
// else is copied. '' when the value does not fill the mask exactly, so a half-typed number is never
// shown with gaps.
function regionMask(mask, value) {
  const raw = regionId(value);
  if (typeof mask !== 'string' || !mask || !raw) return '';
  let out = '';
  let at = 0;
  for (const ch of mask) {
    if (ch === '#' || ch === '9') {
      if (at >= raw.length || !/\d/.test(raw.charAt(at))) return '';
      out += raw.charAt(at);
      at += 1;
    } else if (ch === 'A') {
      if (at >= raw.length || !/[A-Z]/.test(raw.charAt(at))) return '';
      out += raw.charAt(at);
      at += 1;
    } else if (ch === 'X') {
      if (at >= raw.length || !/[A-Z0-9]/.test(raw.charAt(at))) return '';
      out += raw.charAt(at);
      at += 1;
    } else {
      out += ch;
    }
  }
  return at === raw.length ? out : '';
}

// The two-letter code of a locale tag: 'en-AE' and 'ar_SA' are AE and SA, '' when there is none.
function regionLocaleCode(tag) {
  const m = /^[A-Za-z]{2,3}[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(String(tag || '').trim());
  return m ? m[1].toUpperCase() : '';
}

/** One market's profile, frozen, or null when the code is unknown. */
function regionGet(code) {
  try {
    const key = regionCode(code);
    return key ? REGION_DATA[key] : null;
  } catch (e) {
    return null;
  }
}

/** The market codes Atlas carries, sorted, as a new array a caller may change. */
function regionList() {
  return REGION_CODES.slice();
}

/** Every country in the country list, frozen, in the order the file lists them (alpha-2). */
function regionCountries() {
  return COUNTRY_DATA.slice();
}

/** One country from the country list, or null: 'IN', ' in ' and 'In' all give India. A market's
 * profile is separate (regionGet); a country always has a name and usually a dialling code, and only
 * the nine markets carry a profile. */
function regionCountry(code) {
  try {
    if (typeof code !== 'string') return null;
    const key = code.trim().toUpperCase();
    return key.length === 2 ? (COUNTRY_BY_CODE.get(key) || null) : null;
  } catch (e) {
    return null;
  }
}

/** The international dialling code for any country, profile or not: '+971' for 'AE'. '' when the
 * code is unknown or the country has none of its own (Antarctica, Bouvet Island and five more). */
function regionDial(code) {
  const profile = regionGet(code);
  if (profile && typeof profile.dial === 'string') return profile.dial;
  const country = regionCountry(code);
  return country && typeof country.dial === 'string' ? country.dial : '';
}

/** The countries a dialling code belongs to, as a new array: [] when none fits. The value may be a
 * code ('+1', '001'), a dialling code behind its international prefix ('0091'), or a whole
 * international number, in which case the longest dialling code that prefixes it wins. Several
 * countries share one code (+1 covers the United States, Canada and the Caribbean), so this returns
 * every match, in file order, and the caller picks. */
function regionByDial(value) {
  try {
    let digits = regionDigits(value);
    if (!digits) return [];
    if (digits.indexOf('+') === 0) digits = digits.slice(1);
    else if (digits.indexOf('00') === 0) digits = digits.slice(2);
    if (!/^\d{1,16}$/.test(digits)) return [];
    const exact = COUNTRY_BY_DIAL.get('+' + digits);
    if (exact) return exact.slice();
    for (let n = Math.min(digits.length, COUNTRY_LONGEST_DIAL - 1); n >= 1; n -= 1) {
      const hit = COUNTRY_BY_DIAL.get('+' + digits.slice(0, n));
      if (hit) return hit.slice();
    }
    return [];
  } catch (e) {
    return [];
  }
}

// The highest score wins; a tie means the value fits two markets equally well and is no answer.
function regionWinner(scored) {
  let best = -1;
  let code = '';
  let tie = false;
  for (const [candidate, score] of scored) {
    if (score > best) {
      best = score;
      code = candidate;
      tie = false;
    } else if (score === best) {
      tie = true;
    }
  }
  return !tie && code ? code : '';
}

/** The best profile for a value: a country code, a locale tag, a currency code, an international
 * phone number, an IBAN, an identity number or a national mobile number. A document whose check
 * digit passes outweighs one matched on shape alone, which outweighs one whose check digit failed.
 * null when nothing fits, and also when two markets fit equally well (a nine-digit mobile starting 5
 * is both the UAE's and Saudi Arabia's), because a guess is worse than no answer. */
function regionMatch(value) {
  try {
    if (value === null || value === undefined) return null;
    const text = String(value).trim();
    if (!text) return null;
    const upper = text.toUpperCase();

    if (/^[A-Z]{2}$/.test(upper) && REGION_DATA[upper]) return REGION_DATA[upper];

    if (/^[A-Z]{3}$/.test(upper)) {
      const byCurrency = REGION_CODES.filter((c) => REGION_DATA[c].currency && REGION_DATA[c].currency.code === upper);
      if (byCurrency.length === 1) return REGION_DATA[byCurrency[0]];
    }

    const tag = regionLocaleCode(text);
    if (tag && REGION_DATA[tag]) return REGION_DATA[tag];

    // An international phone number: the longest dial code that prefixes it wins, and dial codes are
    // unique, so there is no tie to break.
    const phone = regionDigits(text);
    const international = /^\+\d{7,16}$/.test(phone) || /^00\d{7,16}$/.test(phone);
    if (international) {
      const digits = phone.replace(/^(\+|00)/, '');
      const scored = REGION_CODES
        .filter((c) => digits.indexOf(String(REGION_DATA[c].dial).replace(/\D/g, '')) === 0)
        .map((c) => [c, String(REGION_DATA[c].dial).length]);
      const winner = regionWinner(scored);
      return winner ? REGION_DATA[winner] : null;
    }

    // An IBAN belongs to the market of its first two letters, but only if that market issues one.
    const shaped = regionId(text);
    if (/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(shaped)) {
      const p = REGION_DATA[shaped.slice(0, 2)];
      if (p && p.iban && typeof p.iban.length === 'number' && shaped.length === p.iban.length) return p;
    }

    // An identity number or a national mobile number: every market's own patterns vote, and a check
    // digit that passes outweighs a shape, which outweighs a shape whose check digit failed.
    const normalised = regionId(text);
    const scored = [];
    for (const c of REGION_CODES) {
      const p = REGION_DATA[c];
      let score = 0;
      for (const doc of p.identity || []) {
        // A document whose pattern is a catch-all (a passport with no published grammar) must not vote:
        // otherwise any short alphanumeric string looks like that market's identity.
        if (doc.identifies === false) continue;
        const re = regionPattern(`${c}|id|${doc.key}`, doc.pattern);
        if (!re || normalised.length !== doc.length || !re.test(normalised)) continue;
        if (doc.checksum === 'none') {
          score = Math.max(score, 75);
        } else {
          const fn = doc.formatFn && format[doc.formatFn];
          const checked = fn && typeof fn.valid === 'function' && fn.valid(text);
          score = Math.max(score, checked ? 100 : 40);
        }
      }
      const mobile = regionPattern(`${c}|mobile`, p.mobile && p.mobile.pattern);
      if (mobile && p.mobile && mobile.test(regionNational(text, p))) score = Math.max(score, 80);
      if (score) scored.push([c, score]);
    }
    const winner = regionWinner(scored);
    return winner ? REGION_DATA[winner] : null;
  } catch (e) {
    return null;
  }
}

/** One market's first-level subdivisions — states, emirates, regions, municipalities or
 * governorates — as a new array in the order the file lists them, [] when the market has none or the
 * code is unknown. Every entry carries its code ('AE-DU'), English name, local-language name and
 * language tag (null where no source states one), parent country and kind. */
function regionStates(code) {
  try {
    if (typeof code !== 'string') return [];
    const key = code.trim().toUpperCase();
    const list = key.length === 2 && STATE_DATA[key] ? STATE_DATA[key] : null;
    return list ? list.slice() : [];
  } catch (e) {
    return [];
  }
}

/** One subdivision of a market, by its code ('AE-DU', 'du'), its English name ('Dubai') or its local
 * name ('دبي', case-insensitively). null when the market or the subdivision is unknown, and also
 * when the words fit two entries in that market, because a guess is worse than no answer. */
function regionState(code, subdivision) {
  try {
    if (typeof subdivision !== 'string') return null;
    const want = subdivision.trim().toLowerCase();
    if (!want) return null;
    const list = regionStates(code);
    const hits = list.filter((s) => s.code.toLowerCase() === want || String(s.name).toLowerCase() === want || (s.local && String(s.local).toLowerCase() === want));
    return hits.length === 1 ? hits[0] : null;
  } catch (e) {
    return null;
  }
}

/** A value formatted the way its market writes it, or '' when it cannot be. `money` uses the
 * profile's currency and locale, so Atlas.format applies that currency's decimals and grouping;
 * `date` uses its calendar ('gregory+hijri' shows both) and takes `style: 'dmy'` for DD/MMM/YYYY;
 * `iban`, `emiratesId`, `iqama`, `aadhaar`, `pan`, `ifsc` and `upi` are Atlas.format's own;
 * an identity key the format layer has no function for (`qid`, `civil-id`, `cpr`, `national-id`)
 * is filled from the profile's mask, and so are `mobile` and `card`. Options: `locale`, `numerals`,
 * `calendar`, `showCode`, and `currency` to override the profile's. */
function regionFormat(kind, value, code, options) {
  try {
    const profile = regionGet(code);
    if (!profile || typeof kind !== 'string') return '';
    const k = kind.trim().replace(/\s+/g, '');
    if (!k) return '';
    const o = options || {};
    const locale = o.locale || (profile.locale && profile.locale.default) || 'en';
    const numerals = o.numerals;

    if (k === 'money') {
      return format.money(value, {
        currency: o.currency || (profile.currency && profile.currency.code),
        locale,
        numerals,
        showCode: o.showCode,
      });
    }

    if (k === 'date') {
      const calendar = o.calendar || (profile.dates && profile.dates.calendar) || 'gregory';
      if (calendar === 'gregory+hijri') return format.date.both(value, { locale, numerals, style: o.style });
      return format.date(value, { locale, numerals, style: o.style, calendar: calendar === 'hijri' ? 'hijri' : 'gregory' });
    }

    if (typeof format[k] === 'function') return format[k](value);

    const doc = regionDoc(profile, k);
    if (doc) {
      const masked = regionMask(doc.mask, value);
      if (masked) return masked;
      // A document with more than one published shape — a passport number in its old and its new
      // series — cannot be shown by a single mask. When the document's own pattern accepts the value,
      // show it normalised rather than nothing: the pattern, never the mask, decides what is accepted.
      const raw = regionId(value);
      const re = regionPattern(`${profile.code}|id|${doc.key}`, doc.pattern);
      return re && raw && re.test(raw) ? raw : '';
    }

    if (k === 'mobile') {
      const national = regionNational(value, profile);
      const mask = profile.mobile && profile.mobile.mask;
      return mask ? regionMask(mask, national) : national;
    }

    if (k === 'card') {
      const digits = regionDigits(value);
      if (!/^\d+$/.test(digits)) return '';
      return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    }

    return '';
  } catch (e) {
    return '';
  }
}

/** Whether a value is a well-formed identifier for a market: `{ ok, reason }`, never a throw.
 * `reason` is 'ok' when a check digit was verified, 'shape-only' when the document has none, and
 * otherwise 'empty', 'shape', 'length', 'checksum', 'no-iban', 'unknown-region' or 'unknown-kind'.
 * Kinds: `iban`, `card`, `mobile`, any identity key (`aadhaar`, `pan`, `emirates-id`, `national-id`,
 * `iqama`, `qid`, `civil-id`, `cpr`) and any Atlas.format name with its own `valid`
 * (`emiratesId`, `iqama`, `aadhaar`, `pan`, `ifsc`, `upi`). */
function regionValidate(kind, value, code) {
  const no = (reason) => ({ ok: false, reason });
  try {
    if (value === null || value === undefined || value === '') return no('empty');
    const profile = regionGet(code);
    if (!profile) return no('unknown-region');
    if (typeof kind !== 'string' || !kind.trim()) return no('unknown-kind');
    const k = kind.trim().replace(/\s+/g, '');

    if (k === 'iban') {
      if (!profile.iban || typeof profile.iban.length !== 'number') return no('no-iban');
      const shown = format.iban(value);
      if (!shown) return no('shape');
      const raw = shown.replace(/\s/g, '');
      if (raw.length !== profile.iban.length) return no('length');
      return format.iban.valid(value) ? { ok: true, reason: 'ok' } : no('checksum');
    }

    if (k === 'card') {
      const digits = regionDigits(value);
      if (!/^\d+$/.test(digits)) return no('shape');
      const lengths = (profile.card && profile.card.lengths) || [];
      return lengths.indexOf(digits.length) !== -1 ? { ok: true, reason: 'shape-only' } : no('length');
    }

    if (k === 'mobile') {
      const national = regionNational(value, profile);
      if (!national) return no('empty');
      const re = regionPattern(`${profile.code}|mobile`, profile.mobile && profile.mobile.pattern);
      if (!re) return no('unknown-kind');
      return re.test(national) ? { ok: true, reason: 'shape-only' } : no('shape');
    }

    const doc = regionDoc(profile, k);
    if (doc) {
      const raw = regionId(value);
      if (!raw) return no('empty');
      const re = regionPattern(`${profile.code}|id|${doc.key}`, doc.pattern);
      if (!re || !re.test(raw)) return no('shape');
      const fn = doc.formatFn && format[doc.formatFn];
      if (doc.checksum !== 'none' && fn && typeof fn.valid === 'function') {
        return fn.valid(value) ? { ok: true, reason: 'ok' } : no('checksum');
      }
      return { ok: true, reason: 'shape-only' };
    }

    const fn = format[k];
    if (fn && typeof fn.valid === 'function') {
      return fn.valid(value) ? { ok: true, reason: 'ok' } : no('shape');
    }

    return no('unknown-kind');
  } catch (e) {
    return no('unknown-kind');
  }
}

// `region` is already a top-level helper (the live region), so the public object is built here
// and exported as Atlas.region.
const regionApi = Object.freeze({
  get: regionGet,
  list: regionList,
  match: regionMatch,
  format: regionFormat,
  validate: regionValidate,
  countries: regionCountries,
  country: regionCountry,
  dial: regionDial,
  byDial: regionByDial,
  states: regionStates,
  state: regionState,
});
