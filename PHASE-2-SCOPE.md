# Phase 2 — everything asked for, and where it stands

Last audited: 15 December 2026, 20:40 (Asia/Calcutta), against the conversation from 15:31 to 20:35.
Every line below is something Tabish asked for in that window. Nothing is dropped; anything not yet
built has the release it is planned for. 1.13.0 is built: `template-footer` moved to Delivered, with
the two guide additions (the atomic-vocabulary paragraph and the per-template `uses` list).

## Delivered

| Release | What it carries |
|---|---|
| 1.6.0 | `Atlas.format`: money with the Gulf's three-decimal currencies and India's lakh grouping; IBAN with mod-97; Emirates ID and Saudi Iqama; Hijri with Gregorian. Islamic banking as a brand: jade and gold ramps, 86 of 86 contrast checks. |
| 1.7.0 | Nine regional profiles as JSON (IN, AE, SA, QA, KW, BH, OM, JO, EG), loaded by `Atlas.region`, cross-checked by the build against `Atlas.format`. Unconfirmed rules are null with a note. |
| 1.8.0 | 249 countries as data with calling codes; `country-select` on the combobox; `pin-input` at 4 and 6 digits with resend, error and expiry; `passkey-button`; the authentication guide (passkey, OTP step-up, biometric, device binding, transaction signing). |
| 1.9.0 | Passport formats for the nine markets; one date format everywhere, `DD/MMM/YYYY`, with the Hijri companion; 124 first-level subdivisions for the nine markets; ISO 9362 BIC. |
| 1.13.0 | `template-footer`: navigation columns, the regulatory lines of the UAE and India with the actual regulators named, the disclaimer at body size, the copyright and the small print row, plus an Arabic example. The Templates guide gains the atomic-vocabulary paragraph (sub-atomic is tokens, atoms, molecules and organisms are one component layer, templates compose components, pages compose templates) and the per-template list of composed components read from `uses`. |

## Open — foundations

| Item | Asked | Where it lands |
|---|---|---|
| Arabic with true RTL in every template, bilingual labels | 17:44 | 2.0.0, audited per template |
| Currency symbols as a regional field | 18:21 | 2.0.0 |
| Amount display with hide and show (balance masking) | 18:21 | 2.0.0 |
| Daily available limit: utilisation against remaining | 18:50 | 2.0.0 |
| Duration input in years, months and days (deposits) | 18:50 | 2.0.0 |
| File card: what an uploaded file looks like after upload | 18:50 | 2.0.0 |
| Notification row with unread state | 18:50 | 2.0.0 |
| Export control: PDF, XLS, MT940 behind one menu | 18:38 | 2.0.0 |
| Biller row (logo, name, account) — a component, directory in JSON | 18:38 | 2.0.0 |
| Row-level contextual actions on tables | 18:21 | 2.0.0 |
| QR code login | 18:32 | 2.1.0 |
| Credit card: card artwork, number masking, card features | 18:32 | 2.1.0 |
| Bulk file upload | 18:32 | 2.1.0 |
| Callback request (Middle East norm) | 18:32 | 2.1.0 |
| `_canvas` unpacked as the brand and extension layer | 15:31 | 2.1.0 |

## Open — templates

| Template | Asked | Where it lands |
|---|---|---|
| Onboarding and KYC | 17:12 | 2.0.0 |
| Accounts overview: balance, quick links, pending tasks | 17:44, 18:21 | 2.0.0 |
| Transfer: domestic, then SWIFT with BIC and correspondent | 17:44, 18:38 | 2.0.0 |
| Statement: multi-account, period calendar, export formats | 18:50 | 2.0.0 |
| Form page with 1, 2, 3 or 4 column layout | 18:21 | 2.0.0 |
| Result page: success and failure with reference number | 18:21 | 2.0.0 |
| Error page: 403, 404, 500 | 18:21 | 2.0.0 |
| Search results with filters | 18:21 | 2.0.0 |
| CIF selection | 18:21 | 2.0.0 |
| Auth pages: change, reset and forgot password; OTP with timer and resend | 18:32 | 2.0.0 |
| Service request and mailbox, with trash and restore | 18:50 | 2.0.0 |
| Document requests: cheque book leaf, delivery mode, IBAN letter, balance certificate, clearance letter | 18:50 | 2.0.0 |
| Deposits: amount, currency, maturity in years, months and days | 18:50 | 2.0.0 |
| VAT invoice | 18:50 | 2.0.0 |
| eStatements | 18:50 | 2.0.0 |
| Notifications centre | 18:50 | 2.0.0 |
| Payments: billers, UPI, IMPS, RTGS, NEFT | 18:04, 18:38 | 2.0.0 |
| Maker and checker: approval queue, transaction detail, approve and reject with reason and signature | 18:32, 18:38 | 2.1.0 |
| Workflow and its history: where a transaction is now, which stages remain | 18:32, 18:38 | 2.1.0 |

## Open — data as JSON

| Data | Asked | Where it lands |
|---|---|---|
| Personas: retail, SME, corporate, maker, checker, ops | 18:32, 18:38 | 2.1.0 |
| Workflow definitions: states, transitions, roles, SLAs | 18:38 | 2.1.0 |
| Biller directories per market | 18:38 | 2.0.0 |
| Document catalogue | 18:50 | 2.0.0 |
| Deposit product terms | 18:50 | 2.0.0 |
| Limits configuration | 18:50 | 2.0.0 |
| Table data source: read from JSON, documented like the profiles | 18:21 | 2.0.0 |

## Open — system, docs and evidence

| Item | Asked | Where it lands |
|---|---|---|
| Templates and Pages as real specification types, with the same guarantees as components | 15:31 | 2.0.0 |
| Docs, Rules and the import pack rewritten around templates | 15:31 | 2.0.0, after the first templates land |
| Premium visual uplift: tokens first, then components, gates re-run at each step | 15:31, 18:32 | 2.0.0, in parallel |
| Canvas: drag and drop, device frames, clean markup out; then template seeding; then states | 18:04 | 2.2.0, three steps |
| Watch and widgets as their own small surfaces, not breakpoints | 17:44 | 2.2.0 |
| Import into Stitch, Claude Code and Figma from the pack and the Git link | 15:31 | 2.0.0 for the pack, 2.1.0 for Figma mapping |
| Firefox and WebKit evidence, and the browser pass over the new components | standing | tonight, on the paired Mac |

## The one thing this platform cannot do in code

Regulatory disclosure wording, fee schedules and mandated warning text are the bank's to supply.
Atlas builds the slots, the patterns and the layout; the words come from Tabish or the bank.
