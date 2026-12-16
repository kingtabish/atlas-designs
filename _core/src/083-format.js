// ==========================================================================
// Format: money, IBAN, BIC, Emirates ID, Indian IDs and dates
// ==========================================================================
// The formatting and validation layer for banking screens. Intl does the language work (grouping,
// digits, month names); the rules here are the local ones Intl does not apply, such as the
// three-decimal dinars, the lakh and crore grouping of India, the Umm al-Qura Hijri calendar and
// the Verhoeff check digit on an Aadhaar number.
//
// No dependencies, no network, no DOM. Every function is defensive: bad input (null, undefined, '',
// a string with no number in it, an impossible date) comes back as '' or false instead of throwing,
// so a half-typed form can call any of them on every keystroke.

// ISO 4217 minor units for the currencies this layer meets. Everything not listed takes two, which
// covers AED, SAR, QAR, EGP, INR, USD, EUR and GBP. The dinars take three because 1 dinar is 1000 fils:
// 1.250 JOD is 1 dinar and 250 fils, and rounding it to 1.25 would lose money on screen.
const FMT_DECIMALS = { KWD: 3, BHD: 3, OMR: 3, JOD: 3, IQD: 3, LYD: 3, TND: 3 };

// IBAN length per country (ISO 13616). A country not listed is checked on structure and mod-97
// only, so a form still catches a typo in an IBAN from anywhere else.
const FMT_IBAN_LENGTH = { AE: 23, SA: 24, QA: 29, KW: 30, BH: 22, OM: 23, JO: 30, EG: 29 };

// A locale tag plus the numbering system to render it in: 'arabic' asks for Arabic-Indic digits
// (٠١٢), anything else for Western (012), and a Hijri date adds the Umm al-Qura calendar. Any -u-
// extension already in the tag is replaced, so these three options always decide.
function fmtLocale(locale, numerals, calendar) {
  const raw = typeof locale === 'string' && locale.trim() ? locale.trim() : 'en-AE';
  const base = raw.split('-u-')[0];
  const ext = [`nu-${numerals === 'arabic' ? 'arab' : 'latn'}`];
  if (calendar === 'hijri') ext.push('ca-islamic-umalqura');
  return `${base}-u-${ext.join('-')}`;
}

// A number from a number or from typed text ("1,234.5", "١٢٣٤٫٥", " 42 "). NaN when there is none,
// never an exception. Arabic-Indic digits and separators are folded to Western ones first.
function fmtNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value !== 'string') return NaN;
  const text = value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/\u066b/g, '.')
    .replace(/[\s,\u066c]/g, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(text)) return NaN;
  return Number(text);
}

// A grouped number formatter for a locale and a fixed count of decimals, falling back to plain
// English rather than failing on a locale the browser does not know.
function fmtNumberFormatter(locale, digits) {
  const options = { useGrouping: true, minimumFractionDigits: digits, maximumFractionDigits: digits };
  try {
    return new Intl.NumberFormat(locale, options);
  } catch (e) {
    try {
      return new Intl.NumberFormat('en', options);
    } catch (e2) {
      return null;
    }
  }
}

// The region a locale tag names: 'en-IN' and 'hi-IN' are IN, 'en-AE' and a bare 'en' are AE and ''.
// Intl.Locale knows the tag grammar; the subtag walk is there for an engine that does not.
function fmtRegion(locale) {
  const raw = typeof locale === 'string' && locale.trim() ? locale.trim() : '';
  if (!raw) return '';
  const base = raw.split('-u-')[0];
  try {
    const region = new Intl.Locale(base).region;
    if (region) return region;
  } catch (e) {
    // An engine without Intl.Locale, or a tag it cannot parse: read the subtags by hand below.
  }
  const two = base.split(/[-_]/).slice(1).find((part) => /^[A-Za-z]{2}$/.test(part));
  return two ? two.toUpperCase() : '';
}

// Indian digit grouping, which is not thousands: the last three digits, then groups of two
// (12,34,567.89 for twelve lakh thirty-four thousand ...). The formatted text is regrouped from its
// own digits, so the result is the same whether the engine's ICU data already grouped it or not,
// and calling it twice changes nothing.
function fmtIndian(text) {
  const sign = text.charAt(0) === '-' ? '-' : '';
  const body = sign ? text.slice(1) : text;
  const parts = /^([\d,]+)(\D[\s\S]*)?$/.exec(body);
  if (!parts) return text;
  const digits = parts[1].replace(/,/g, '');
  if (digits.length <= 3) return text;
  const head = digits.slice(0, -3);
  const tail = digits.slice(-3);
  return `${sign}${head.replace(/\B(?=(\d{2})+$)/g, ',')},${tail}${parts[2] || ''}`;
}

/** Money in the currency's own decimals: 1,234.500 for KWD, 1,234.50 for AED (the default when no currency is given). `showCode` appends the ISO code ("1,234.500 KWD") because a three-decimal figure alone is easy to misread; `numerals: 'arabic'` renders ١٬٢٣٤٫٥٠٠ and Western digits are the default. `locale: 'en-IN'` groups in lakhs and crores (12,34,567.89) and INR, like every currency not listed above, takes two decimals. */
function fmtMoney(value, options) {
  const o = options || {};
  const amount = fmtNumber(value);
  if (!Number.isFinite(amount)) return '';
  const code = String(o.currency || 'AED').trim().toUpperCase();
  const digits = Object.prototype.hasOwnProperty.call(FMT_DECIMALS, code) ? FMT_DECIMALS[code] : 2;
  const formatter = fmtNumberFormatter(fmtLocale(o.locale, o.numerals), digits);
  if (!formatter) return '';
  let text = formatter.format(amount);
  // Arabic-Indic digits group the same way in every system; only Western digits are regrouped here.
  if (o.numerals !== 'arabic' && fmtRegion(o.locale) === 'IN') text = fmtIndian(text);
  return o.showCode ? `${text} ${code}` : text;
}

// The mark a market prints for its money, and where it goes, taken from the nine profiles the build
// bundles into the Region section (which is in scope above this file). Nothing is guessed: a currency
// no profile carries answers null, so a screen falls back to the ISO code rather than inventing a sign.
function fmtCurrencyMark(code) {
  const want = String(code || '').trim().toUpperCase();
  if (!want || typeof REGION_DATA === 'undefined' || !REGION_DATA) return null;
  for (const key of Object.keys(REGION_DATA)) {
    const cur = REGION_DATA[key].currency;
    if (!cur || cur.code !== want) continue;
    // A market whose official mark is not yet shippable (the UAE's is a graphic, not a character;
    // Saudi's needs a font that carries it) sets symbol null, and the ISO code is printed instead.
    // A mark is never invented, and a blank is never left where money should be.
    if (!cur.symbol) return { code: want, symbol: want, position: cur.symbolPosition === 'suffix' ? 'suffix' : 'prefix', spaced: true };
    return { code: want, symbol: cur.symbol, position: cur.symbolPosition === 'suffix' ? 'suffix' : 'prefix' };
  }
  return null;
}

/** The mark a market prints for its money: \`₹\` for INR, and the ISO code (\`AED\`, \`SAR\`) for a market whose own mark has no shippable glyph yet. '' when no profile carries that currency, so a template can test for it and print the ISO code instead. */
function fmtSymbol(code) {
  const mark = fmtCurrencyMark(code);
  return mark ? mark.symbol : '';
}

/** Money with its market's own mark, in the currency's own decimals and placement: \`₹12,34,567.89\` for India (the mark before the amount, no space), \`1,250.500 د.ك\` for Kuwait (after it, one space). A currency with no profile falls back to the plain number, so a screen never prints a symbol it made up. '' when the value holds no number. */
function fmtMoneySymbol(value, options) {
  const o = options || {};
  const text = fmtMoney(value, o);
  if (!text) return '';
  const mark = fmtCurrencyMark(o.currency || 'AED');
  if (!mark) return text;
  if (mark.position === 'suffix') return `${text}\u00a0${mark.symbol}`;
  return mark.spaced ? `${mark.symbol}\u00a0${text}` : `${mark.symbol}${text}`;
}

// The letters and digits of an IBAN with spaces, dashes and lower case removed.
function fmtIbanRaw(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\s\u00a0-]/g, '').toUpperCase();
}

// Mod-97 as ISO 13616 defines it: the first four characters move to the end, each letter counts as
// 10 to 35, and the remainder is kept at every step so the number never grows past 97 × 100.
// A valid IBAN leaves remainder 1. Returns -1 for a character that cannot appear in one.
function fmtMod97(iban) {
  const text = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const ch of text) {
    const code = ch >= 'A' && ch <= 'Z' ? ch.charCodeAt(0) - 55 : ch.charCodeAt(0) - 48;
    if (code < 0 || code > 35) return -1;
    rest = (rest * (code > 9 ? 100 : 10) + code) % 97;
  }
  return rest;
}

/** The IBAN grouped in fours for display, ready for a table cell or a confirmation screen: AE07 0331 2345 6789 0123 456. Lower case and spaces in the input are fine; '' comes back for anything that is not shaped like an IBAN (two letters, two check digits, then letters and digits). */
function fmtIban(value) {
  const raw = fmtIbanRaw(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]*$/.test(raw)) return '';
  return raw.replace(/(.{4})/g, '$1 ').trim();
}

/** The same value with only its last four characters showing: •••• 3456. */
fmtIban.mask = function mask(value) {
  const raw = fmtIbanRaw(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(raw)) return '';
  return `•••• ${raw.slice(-4)}`;
};

/** The real check: structure, the country's length rule for AE, SA, QA, KW, BH, OM, JO and EG, and mod-97 = 1. False for anything unusable. */
fmtIban.valid = function valid(value) {
  const raw = fmtIbanRaw(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(raw)) return false;
  const expected = FMT_IBAN_LENGTH[raw.slice(0, 2)];
  if (expected && raw.length !== expected) return false;
  return fmtMod97(raw) === 1;
};

// The digits of an ID with spaces and dashes removed. Nothing else is dropped, so stray letters are
// caught by the checks below instead of quietly disappearing.
function fmtIdDigits(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\s\u00a0-]/g, '');
}

// Weighted digit sum, mod 10: the check the UAE prints as the last digit of an Emirates ID and Saudi
// Arabia as the last digit of a national ID or Iqama. Walk the digits from the right, double every
// second one (the check digit itself is never doubled), add the digits of each product (14 counts as
// 1 + 4, which is the same as subtracting 9), and the whole sum must end in 0. Returns the remainder
// so callers can compare with 0, or -1 when the text holds something that is not a digit.
function fmtCheckSum(digits) {
  let sum = 0;
  let doubled = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48;
    if (d < 0 || d > 9) return -1;
    if (doubled) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    doubled = !doubled;
  }
  return sum % 10;
}

/** An Emirates ID as 784-1990-1234567-1: 15 digits, normalised from any spacing, '' when it is not that shape. The check digit is not verified here; `valid` does that. */
function fmtEmiratesId(value) {
  const digits = fmtIdDigits(value);
  if (!/^784\d{12}$/.test(digits)) return '';
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 14)}-${digits.slice(14)}`;
}

/** Whether a value is a well-formed Emirates ID with a correct check digit. False for anything unusable. */
fmtEmiratesId.valid = function valid(value) {
  const digits = fmtIdDigits(value);
  return /^784\d{12}$/.test(digits) && fmtCheckSum(digits) === 0;
};

/** A Saudi Iqama as 2 345 678 901: 10 digits whose first digit is 1 for a national ID or 2 for a resident permit. A 15-digit value that starts with 784 is read as an Emirates ID, because many Gulf screens use one field for both. */
function fmtIqama(value) {
  const digits = fmtIdDigits(value);
  if (/^784\d{12}$/.test(digits)) return fmtEmiratesId(digits);
  if (!/^[12]\d{9}$/.test(digits)) return '';
  return `${digits.slice(0, 1)} ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

/** Whether a value is a well-formed Iqama (or national ID) with a correct check digit, or an Emirates ID. False for anything unusable. */
fmtIqama.valid = function valid(value) {
  const digits = fmtIdDigits(value);
  const shaped = /^784\d{12}$/.test(digits) || /^[12]\d{9}$/.test(digits);
  return shaped && fmtCheckSum(digits) === 0;
};

// ---------------------------------------------------------------- India

// The shape every Indian code below is stored in: upper case, with spaces, no-break spaces and
// dashes dropped, so a pasted "ABCD0 123456" normalises like typed text. Nothing else is removed,
// so a stray symbol is caught by the check below instead of quietly disappearing.
function fmtCodeRaw(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\s\u00a0-]/g, '').toUpperCase();
}

/** An IFSC (the branch code printed on every Indian cheque) as ABCD0123456: four letters, a reserved 0, then six letters or digits. '' when it is not that shape; `valid` is the same check, for a form. */
function fmtIfsc(value) {
  const raw = fmtCodeRaw(value);
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(raw) ? raw : '';
}

/** Whether a value is a well-formed IFSC. False for anything unusable. There is no check digit in an IFSC, so the shape is the whole check. */
fmtIfsc.valid = function valid(value) {
  return fmtIfsc(value) !== '';
};

/** A PAN (the income tax number) normalised to ten characters: five letters, four digits, one letter. '' when it is not that shape. The fourth letter's holder type (P for a person, C for a company) and the fifth letter's surname initial are not checked here: the rule is the shape a form has to enforce. */
function fmtPan(value) {
  const raw = fmtCodeRaw(value);
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(raw) ? raw : '';
}

/** Whether a value is a well-formed PAN. False for anything unusable. */
fmtPan.valid = function valid(value) {
  return fmtPan(value) !== '';
};

// Verhoeff: the check digit Aadhaar prints as its twelfth digit. The scheme is a dihedral group D5
// (the symmetries of a pentagon) rather than simple arithmetic: each digit is permuted by its
// position, the permutations are composed with a multiplication table, and a correct number leaves
// the running value at 0. Composing them catches every single-digit error and every adjacent
// transposition, which a plain sum of digits does not.
//   d[c][p]  the multiplication table: compose a running check value c with a permuted digit p.
//   p[i][n]  the permutation applied to digit n at position i, a different one for each of the 8
//            positions in the cycle, counted from the right.
// Walk the digits from the right, replace each with its permuted value, compose it into the running
// value, and the number is valid when the result is 0. (The issuer computes the check digit by
// running the same walk over the first eleven digits and taking the inverse, which is why a typing
// slip almost never lands on another valid number.)
const FMT_VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const FMT_VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

// The running value after the whole number: 0 when the Verhoeff check digit is right, -1 when the
// text holds something that is not a digit.
function fmtVerhoeff(digits) {
  let c = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const n = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (n < 0 || n > 9) return -1;
    c = FMT_VERHOEFF_D[c][FMT_VERHOEFF_P[i % 8][n]];
  }
  return c;
}

// Aadhaar and its VID: the printed Aadhaar is 12 digits, a Virtual ID is 16. Both go through
// fmtIdDigits, so a 16-digit VID reaches the shape test and fails it there, which is the point: a
// bank screen that asks for an Aadhaar must not silently accept a VID.
/** An Aadhaar number grouped as 1234 5678 9012: twelve digits that do not start with 0 or 1, normalised from any spacing. '' for anything else, including a 16-digit VID. The Verhoeff check digit is not verified here; `valid` does that. */
function fmtAadhaar(value) {
  const digits = fmtIdDigits(value);
  if (!/^[2-9]\d{11}$/.test(digits)) return '';
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
}

/** Whether a value is a well-formed Aadhaar number: twelve digits, first digit 2 to 9, and a correct Verhoeff check digit. False for anything unusable, a VID included. */
fmtAadhaar.valid = function valid(value) {
  const digits = fmtIdDigits(value);
  return /^[2-9]\d{11}$/.test(digits) && fmtVerhoeff(digits) === 0;
};

/** A BIC (ISO 9362), the SWIFT address of the bank an international transfer goes to, normalised from any spacing or lower case: BANKGB2L, or BANKGB2LXXX with the branch a head office writes as XXX. Four letters for the bank, two for the country, two for the location, then an optional three-character branch. '' when it is not that shape. */
function fmtBic(value) {
  const raw = fmtCodeRaw(value);
  return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?$/.test(raw) ? raw : '';
}

/** Whether a value is a well-formed BIC. False for anything unusable. A BIC carries no check digit, so the shape is the whole check; the two country letters are checked for shape only, not against ISO 3166-1, and a bank that publishes a BIC the location code does not cover is not caught here. */
fmtBic.valid = function valid(value) {
  return fmtBic(value) !== '';
};

/** A UPI id in the form handle@bank (tabish@okhdfcbank), lower case, from any spacing and casing: a local part of 1 to 64 letters, digits, dots, hyphens and underscores that starts and ends with a letter or digit, then one @, then a bank handle of 2 to 30 letters and digits with optional inner dots. '' for anything else. Case is folded because the NPCI directory treats a UPI id as case-insensitive. */
function fmtUpi(value) {
  if (typeof value !== 'string') return '';
  const raw = value.trim().toLowerCase();
  if (!raw || raw.length > 96) return '';
  return /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@[a-z0-9](?:[a-z0-9.]{0,28}[a-z0-9])?$/.test(raw) ? raw : '';
}

/** Whether a value is a well-formed UPI id (handle@bank). False for anything unusable. There is no check digit in a UPI id, so the shape is the whole check. */
fmtUpi.valid = function valid(value) {
  return fmtUpi(value) !== '';
};

// A Date from a Date, a timestamp or a string, plus whether it was a bare civil date (YYYY-MM-DD).
// A bare date is read at midnight UTC and formatted in UTC, so '2026-12-15' stays 15 December in
// every timezone; a Date or a full timestamp keeps its own moment and local date. null when there is
// no date in the value at all.
function fmtCivil(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : { date: value, utc: false };
  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : { date: d, utc: false };
  }
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text) return null;
  const civil = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (civil) {
    const d = new Date(Date.UTC(Number(civil[1]), Number(civil[2]) - 1, Number(civil[3])));
    if (Number.isNaN(d.getTime()) || d.getUTCMonth() !== Number(civil[2]) - 1) return null;
    return { date: d, utc: true };
  }
  const d = new Date(text);
  return Number.isNaN(d.getTime()) ? null : { date: d, utc: false };
}

// The three pieces of one date in one calendar, in the order a screen shows them: day, month, year.
// `sep` is what goes between the pieces (' ' for 15 Dec 2026, '/' for 15/Dec/2026), and `padDay` asks
// the engine for a two-digit day, so DD is always two characters (05/Dec/2026) and the Arabic-Indic
// digits are padded in their own numbering system. The era ("AH", "AD") is left out: the column
// heading says which calendar this is.
function fmtDateRead(civil, locale, numerals, calendar, sep, padDay) {
  const parts = {
    day: padDay ? '2-digit' : 'numeric',
    // Hijri months are spelled out (Rajab, not Raj.), Gregorian ones abbreviated (Dec); the
    // abbreviations of the Hijri months are too cryptic for a screen.
    month: calendar === 'hijri' ? 'long' : 'short',
    year: 'numeric',
  };
  if (civil.utc) parts.timeZone = 'UTC';
  const read = (tag) => {
    const formatter = new Intl.DateTimeFormat(tag, parts);
    const found = {};
    for (const part of formatter.formatToParts(civil.date)) {
      if (part.type === 'day' || part.type === 'month' || part.type === 'year') found[part.type] = part.value;
    }
    return found.day && found.month && found.year ? `${found.day}${sep}${found.month}${sep}${found.year}` : '';
  };
  try {
    return read(fmtLocale(locale, numerals, calendar));
  } catch (e) {
    try {
      return read(fmtLocale('en', numerals, calendar));
    } catch (e2) {
      return '';
    }
  }
}

/** A date for a banking screen: 15 Dec 2026, or 6 Rajab 1448 with `calendar: 'hijri'` (Umm al-Qura, the calendar Saudi Arabia uses). `style: 'dmy'` gives the same date as 15/Dec/2026, or 6/Rajab/1448 — the one format every screen in this layer uses for entry and read-only alike. `numerals: 'arabic'` renders the digits in Arabic-Indic form. '' for anything that is not a date. */
function fmtDate(value, options) {
  const o = options || {};
  const civil = fmtCivil(value);
  if (!civil) return '';
  const calendar = o.calendar === 'hijri' ? 'hijri' : 'gregory';
  // Day first, in a fixed order: a table column or a receipt reads the same in every locale, and en-AE
  // would otherwise put the month first.
  const dmy = o.style === 'dmy';
  return fmtDateRead(civil, o.locale, o.numerals, calendar, dmy ? '/' : ' ', dmy);
}

/** Both calendars for screens that must show them together: 6 Rajab 1448 · 15 Dec 2026, or with `style: 'dmy'` 06/Rajab/1448 · 15/Dec/2026. '' when the value is not a date. */
fmtDate.both = function both(value, options) {
  const o = options || {};
  const hijri = fmtDate(value, { locale: o.locale, numerals: o.numerals, calendar: 'hijri', style: o.style });
  const gregory = fmtDate(value, { locale: o.locale, numerals: o.numerals, calendar: 'gregory', style: o.style });
  return hijri && gregory ? `${hijri} · ${gregory}` : '';
};

/** The shorthand for the one date format: `date.dmy(value)` is 15/Dec/2026, `date.dmy(value, { calendar: 'hijri' })` is 6/Rajab/1448, and `date.dmy.both(value)` is 06/Rajab/1448 · 15/Dec/2026. Same options as `date`. */
fmtDate.dmy = function dmy(value, options) {
  const o = options || {};
  return fmtDate(value, { locale: o.locale, numerals: o.numerals, calendar: o.calendar, style: 'dmy' });
};

/** The two-calendar companion of `dmy`: 06/Rajab/1448 · 15/Dec/2026. '' when the value is not a date. */
fmtDate.dmy.both = function both(value, options) {
  return fmtDate.both(value, Object.assign({}, options, { style: 'dmy' }));
};

// The public shape. Each name is a function; the checks hang off the one they belong to
// (iban.valid, emiratesId.valid, iqama.valid, ifsc.valid, pan.valid, aadhaar.valid, upi.valid,
// bic.valid) and the other date styles off date.both and date.dmy (.both). Money has two companions:
// symbol(code) for the mark alone and moneySymbol(value, options) for the mark on the amount.
const format = {
  money: fmtMoney,
  moneySymbol: fmtMoneySymbol,
  symbol: fmtSymbol,
  iban: fmtIban,
  emiratesId: fmtEmiratesId,
  iqama: fmtIqama,
  ifsc: fmtIfsc,
  pan: fmtPan,
  aadhaar: fmtAadhaar,
  upi: fmtUpi,
  bic: fmtBic,
  date: fmtDate,
};
