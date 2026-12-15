# Region profiles

One JSON file per market, `<ISO 3166-1 alpha-2>.json` in lower case. Every country-specific fact
a banking screen needs lives here, not in a component: currency and its decimals, how digits group,
the calendar, the mobile number, identity documents with their check digits, the IBAN, payment
rails, address order and the segments served.

`Atlas.region` reads these profiles. The build (`node _core/build.mjs`) parses every file, checks it
against `Atlas.format`, and writes the data into the `atlas:regions` block of `_core/src/081-region.js`,
so it ships inside `_core/atlas.js` and a page opened from `file://` needs no fetch. The JSON stays
the only copy: never repeat a profile as a JavaScript literal.

## The shape, once

Every file carries exactly these keys, in this order. A key outside this list fails the build, so the
nine files cannot drift apart.

| Key | Type | What it holds |
| --- | --- | --- |
| `$shape` | string | Always `atlas-region/2`. Bumped only if this table changes: `/1` had no `currency.symbol` and no `currency.symbolPosition`. |
| `code` | string | ISO 3166-1 alpha-2, upper case, equal to the file name. |
| `name` | string | The market's English name. |
| `dial` | string | International dialling code, with the plus: `+971`. |
| `locale` | object | `default` (a BCP-47 tag such as `en-AE`), `languages` (primary first), `arabicPrimary` (boolean), optional `note`. A product default, not a legal fact. |
| `currency` | object | `code` (ISO 4217), `decimals` (matches `Atlas.format.money`), `grouping` (`western` or `indian`), `symbol` (the market's own mark, at most four characters, no digits), `symbolPosition` (`prefix` before the amount, `suffix` after it), and a `note` naming where the mark and its placement were read. `Atlas.format.symbol(code)` returns the mark and `Atlas.format.moneySymbol(value, { currency })` prints the amount with it. |
| `dates` | object | `calendar` (`gregory`, `gregory+hijri` or `hijri`), `timezone` (IANA), `weekend` (day names), `firstDayOfWeek` (ISO: 1 Monday to 7 Sunday), optional `note`. |
| `mobile` | object | `pattern` (regex on the national significant number), `nationalLength`, `mask` (`#` is a digit), `e164Pattern`, `example`, optional `note`. |
| `identity` | array | One object per document, below. |
| `iban` | object | `length` (ISO 13616, or `null` when the market has no IBAN), `example` (a valid one, or `null`), optional `note`. |
| `account` | object | `pattern` for the domestic account (the BBAN when there is an IBAN), optional `note`. |
| `card` | object | `lengths` (an array of accepted digit counts), optional `note`. |
| `rails` | array | One object per payment rail, below. An empty array needs a `notes.rails` entry saying why. |
| `address` | object | `order` (field names in print order), optional `note`. |
| `segments` | array | Banking segments served: `retail`, `sme`, `corporate`, `private`, `islamic`, `government`, `nri`. |
| `notes` | object | Optional. Keyed strings for open questions (`rails`, `identity`) and `sources`. |

An identity document:

| Key | Type | What it holds |
| --- | --- | --- |
| `key` | string | Stable name used by `Atlas.region.validate('aadhaar', …)`: `aadhaar`, `pan`, `emirates-id`, `national-id`, `iqama`, `qid`, `civil-id`, `cpr`. |
| `name` | string | The document's name as a screen shows it. |
| `formatFn` | string or null | The `Atlas.format` function that formats and validates it: `aadhaar`, `pan`, `emiratesId`, `iqama`. `null` when the format layer has none, and then `mask` does the formatting. A passport number is `null`: its shape is per market, so it lives in `pattern`, not in the format layer. |
| `checksum` | string | `verhoeff`, `luhn`, `mod97` or `none`. `none` means the shape is the whole check. |
| `length` | number | Digit or character count. |
| `pattern` | string | Regex on the normalised value (spaces and dashes removed, letters upper case). |
| `mask` | string | Display template: `#` or `9` is a digit slot, `A` a letter slot, `X` a letter or a digit, anything else is copied. Slot count must equal `length`. When a mask cannot be filled but the document's `pattern` accepts the value — a passport number in a second published series — `Atlas.region.format` shows the normalised value, because the pattern, not the mask, decides what is accepted. |
| `example` | string | A well-formed value. With a check digit, the build proves it validates and that a one-digit change does not. |
| `note` | string | Optional. Required when the check is shape only, to say why. |

A payment rail: `code`, `name`, `kind` (`instant`, `rtgs`, `batch`, `card`), optional `note`, and an
optional `limits` object with any of `perTransaction`, `perDay`, `quickTransferLimit`, each with its
`currency` and a `note`.

## Passports, and what is confirmed about them

Every market's `identity` list carries a `passport` document beside its national ID, in the same
shape, with `formatFn: null`, `checksum: "none"` and a note. No passport number carries a published
check digit — ICAO Doc 9303 puts one on the machine-readable field, not on the printed number — so the
pattern is the whole check. Read on 15 December 2026:

| Market | Shape in the profile | Source | Status |
| --- | --- | --- | --- |
| IN | 8 characters: a letter then seven digits, or two letters then six | Passport Seva practice for the long-standing series; Gulf News, 29 October 2025, for the two-letter series the 2025 e-passports use; sample `A2096457` | confirmed for both series |
| AE | 9 characters from 0-9 and C, F, G, H, J, K, L, M, N, P, R, T, V, W, X, Y, Z, never all digits | the Emirati passport's identity page (which takes the list from ICAO 9303) and Microsoft's UAE passport definition; sample `L12345678` from Abu Dhabi's patient-identifier standard | confirmed |
| EG | 9 characters: a letter then eight digits | Keesing's document description, quoted by the Canadian IRB (numbering: 8 digits, preceded by a letter) | confirmed |
| OM | 9 characters: two letters then seven digits | the published sample values for Omani passports (`KG9280921`) | one source |
| JO | 7 characters: a letter then six digits, or ten digits | the Passport Handbook description quoted by the Canadian IRB; a published identifier table adds the ten-digit variant | one source, variant included |
| SA | 7 characters | two published data grammars agree on seven characters and disagree on the letters (one letter and six digits, or two letters and five), so the field accepts any seven letters or digits | **unconfirmed**: no Saudi publication states it |
| QA | 8 digits, or two letters then seven digits | two published identifier tables disagree, so the field accepts both | **unconfirmed** |
| BH | 8 or 9 characters: one or two letters then seven digits | one published identifier grammar | **unconfirmed** |
| KW | 1 to 9 letters or digits | no source states a Kuwaiti format; the field accepts what ICAO 9303 allows its document-number field | **unconfirmed**, and deliberately permissive |

The unconfirmed rows are the point of the note on each document: a form that refuses a real passport
number is worse than one that accepts a mistyped one, because the number is checked against the
document itself. Where a market publishes a format later, tighten the `pattern` and change the note.

## Rules for a new market

1. Copy an existing file, change the code and every value.
2. Mark anything you cannot source as `null` with a `note` saying what needs confirming. Never invent
   a length, a check digit or a rail.
3. Run `node _core/build.mjs`. It names the region and the key that is wrong.
4. Add the rail or document to `Atlas.format` first if it needs a check digit the format layer does
   not have yet; until then `checksum` is `none` and the note says so.

## states/: the first-level subdivisions of every market

One file per market, `states/<code>.json`, lowercase and matched to a market profile: `in.json`,
`ae.json`, `sa.json`, `qa.json`, `kw.json`, `bh.json`, `om.json`, `jo.json`, `eg.json`. The build
parses each, checks it, and writes it into the `atlas:states` block of `_core/src/081-region.js`, so
`Atlas.region.states(code)` and `state(code, subdivision)` read it without a fetch.

| Key | Type | What it holds |
| --- | --- | --- |
| `$shape` | string | Always `atlas-region-states/1`. |
| `code` | string | ISO 3166-1 alpha-2 of the market, equal to the file name, and a market with a profile. |
| `name` | string | The market's English name, equal to its profile's. |
| `count` | number | The number of entries in `states`. The build also holds its own count per market and fails on a partial list. |
| `source` | object | `name`, `url` and `retrieved` (the day it was read), plus `names` on India for where its Hindi names came from. |
| `districts` | string | Required. Says what second level is out of scope for this market, so the file is never read as a complete national list. |
| `states` | array | The subdivisions, in the source's order. |

A subdivision:

| Key | Type | What it holds |
| --- | --- | --- |
| `code` | string | Its stable ISO 3166-2 code, `AE-DU`. Unique across every market, not only its own. |
| `name` | string | The name a screen shows: the standard's name with its diacritics dropped, and its English form where the standard gives one beside the transliteration. |
| `local` | string or null | The name in the market's own language. `null` needs a `note` saying why no source states one. |
| `localLang` | string or null | The BCP-47 tag of that name (`ar`, `hi`), `null` exactly when `local` is. |
| `parent` | string | The market's alpha-2, the same for every entry in the file. |
| `kind` | string | `state`, `union-territory`, `emirate`, `region`, `municipality` or `governorate`. |
| `note` | string | Optional, required when `local` is null. |

Counts the build asserts, each the number its source states: India 36 (28 states, 8 union
territories), the UAE 7, Saudi Arabia 13, Qatar 8, Kuwait 6, Bahrain 4, Oman 11, Jordan 12, Egypt 27.
It also refuses a duplicate code, a code outside its parent, a `parent` that is not its own market, and
a market with a profile that has no file (or a file with no profile).

Read on 15 December 2026, from the ISO 3166-2 entry for each market as Wikipedia reproduces it — its
subdivision codes, its names and its local names, with the notes saying what the standard itself
carries and what the reproduction adds. Each file records its own source and day. India's Hindi names
come from Hindi Wikipedia's list of states and union territories, recorded in that file's
`source.names`.

Second-level districts are out of scope everywhere: they are a list per state, emirate or governorate,
the sources for them are not the same list, and a partial one in an address form is worse than none.
Every file says so in its `districts` string.

## countries.json: every country, not just the nine markets

A picker cannot ship 249 `<option>`s by hand, and a phone field needs a dialling code for a country
that has no banking profile. `countries.json` holds the world's countries as data, one file beside the
nine profiles, and the build writes it into the `atlas:countries` block of `_core/src/081-region.js`
the same way. `Atlas.region.countries()`, `country(code)`, `dial(code)` and `byDial(value)` read it.

| Key | Type | What it holds |
| --- | --- | --- |
| `$shape` | string | Always `atlas-countries/1`. |
| `source` | object | `iso`, `dial`, `dialCrossCheck` and `trunk`, each `name`, `url` and `retrieved` (the day it was read). `iso` also carries `count`, the number of countries the source states. |
| `unconfirmed` | array | The alpha-2 codes whose dialling code could not be confirmed. Each of them has `dial: null` and a `note`. |
| `countries` | array | One object per country, in alpha-2 order. |

A country:

| Key | Type | What it holds |
| --- | --- | --- |
| `code` | string | ISO 3166-1 alpha-2, upper case. |
| `alpha3` | string | ISO 3166-1 alpha-3. |
| `numeric` | string | ISO 3166-1 numeric, three digits with its leading zeros. |
| `name` | string | The ISO 3166-1 English short name, exactly as the source states it, inverted forms included (`Korea, Republic of`). |
| `dial` | string or null | Country calling code with the plus: `+91`. `null` only for a country the source could not confirm. |
| `trunk` | string or null | National (trunk) prefix: `0` for India, the UAE and the United Kingdom, `1` in the NANP, `8` for Russia. `null` where the country has none, as Italy, Singapore and Qatar do. |
| `profile` | string | Only on the markets with a profile: the file name, `in.json`. |
| `note` | string | Only where something needs saying, in particular why a `dial` is null. |

### Where the values come from

Read on 15 December 2026, and recorded again in the file's own `source` block so it travels with the
data:

- **ISO 3166-1**: names, alpha-2, alpha-3 and numeric, from the
  `lukes/ISO-3166-Countries-with-Regional-Codes` list, which reproduces ISO's own assignment. 249
  entries, which is ISO 3166-1's current count; the build asserts the number rather than accepting
  whatever the file holds, and says so if the two disagree.
- **Calling codes**: Google's libphonenumber `PhoneNumberMetadata.xml`, `countryCode` on each
  territory, whose own header names the ITU as its main source. Cross-checked against the ITU numbers
  in the UN's `datasets/country-codes` (its `Dial` column): they agree for all 242 countries that have
  a code.
- **Trunk prefixes**: `nationalPrefix` in the same libphonenumber metadata.

A calling code is not unique, and that is a fact of the list rather than an error: +1 covers the
United States, Canada and 23 more, +44 the United Kingdom and three crown dependencies, +7 Russia and
Kazakhstan, +39 Italy and the Holy See. `Atlas.region.byDial('+1')` returns all of them, in file
order, and the caller picks.

### What is flagged rather than invented

Seven countries have `dial: null` and a note, because no source states a calling code of their own:
Antarctica, Bouvet Island, the French Southern Territories, Heard Island and McDonald Islands,
Pitcairn, South Georgia and the South Sandwich Islands, and the United States Minor Outlying Islands.
They are uninhabited or served from another country's plan (47 Norway, 262 Réunion, 500 the Falklands,
672 the Australian Antarctic Territory, 870 Inmarsat), so stamping one of those on the entry would put
a wrong code in a phone field. The build fails if a `null` dial is not named in `unconfirmed` and
carries no note, and warns, listing them, on every run.

To refresh the list: read the sources again, rewrite `countries.json` and its `source.retrieved`, then
run `node _core/build.mjs` and `node _core/regions/countries-check.mjs`.
