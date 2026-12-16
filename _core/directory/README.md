# Directory data — catalogues a screen reads

Seven catalogues, one shape (`atlas-directory/1`), sample records only. Nothing here is a real
customer's data: where a company or bank name is real, every reference, account number and figure is
invented, and each file says so in its own `note`. Anything the bank must supply (a fee, a rate, a
turnaround, an SLA or an early-withdrawal rule) is a bracketed slot, never a made-up rule. Replace the
files with a bank's own export before anyone uses them for real.

## Files

```
_core/directory/billers/ae.json  sa.json  in.json
_core/directory/beneficiaries/ae.json  sa.json  in.json
_core/directory/documents.json
_core/directory/deposits.json
_core/directory/limits.json
_core/directory/personas.json
_core/directory/workflows.json
```

Billers and beneficiaries are one file per market; the five catalogues below are one file each. Every
file carries `$shape`, `kind`, `note` and its list. The build (`node _core/build.mjs`) validates each
file: the fixed key shape, a unique `id` in every list, and every `market` (or entry in `markets`)
matching a profile in `_core/regions/`. A file that references an unknown market fails the build by
name, the same way a region profile does.

## Why these are files and not tokens

A biller is a logo, a name and a reference. A beneficiary is a name, an account and a bank. A document,
a deposit product, a limit, a persona and a workflow are likewise records a screen reads and a bank replaces with its own. None is a value CSS or Figma can consume, so none belongs in the token layer.
This folder is only the data; the rows that show them are existing components (`biller-row`,
`entity-option`, `table`, `timeline`, `choice-card`).

## Billers

| Field | Meaning |
|---|---|
| `id` | Stable key, `AE-B1` style. Never reused. |
| `name` | The name a customer recognises, short enough to sit in a row. |
| `legalName` | The registered name, for a detail view or a receipt. |
| `category` | `utility`, `telecom`, `transport`, `government`, `insurance`. Drives the icon and the grouping. |
| `billerCode` | The reference the bank's billing system uses. |
| `accountLabel` | What the account field is called in this market: `Consumer number`, `Customer ID`, `Policy number`. |
| `account` | The sample account or consumer number, invented. |
| `logo` | A URL or `null`. `null` is expected: the row falls back to `initials`, which is why they are always present. |
| `initials` | Two characters, the fallback mark. |
| `savedByUser` | True when the customer has paid this biller before, which is what puts it at the top of a picker. |
| `favourite` | True when the customer pinned it. |

## Beneficiaries

| Field | Meaning |
|---|---|
| `id` | Stable key, `ben_ae_1` style. |
| `type` | `individual` or `corporate`. A corporate beneficiary usually carries a contact and a tax reference; a person carries a mobile and an email. |
| `name` | As the customer saved it. |
| `account` | IBAN for the Gulf, `IFSC / account` for India, because India has no IBAN. |
| `bank` | The receiving bank, by the name a customer would use. |
| `currency`, `country` | What the account is held in and where. A cross-border payment needs both. |
| `mobile`, `email` | Contact for a person; for a company these are the office and the accounts desk. |
| `savedByUser`, `favourite` | Same meaning as above. |
| `initials` | Two characters, the fallback for a missing logo or avatar. |

## Documents — `documents.json`

The catalogue the document-requests template reads. Eight document types, each available in the
markets listed; `markets` must name region profiles that exist.

| Field | Meaning |
|---|---|
| `id` | Stable key, `cheque-book` style. |
| `name` | The name the customer sees on the choice card. |
| `description` | One sentence saying what the document is for. |
| `channels` | How it can be requested or delivered: `branch`, `courier`, `online`. At least one. |
| `fee` | The fee wording slot, bracketed. The fee schedule is the bank's to supply. |
| `turnaround` | The turnaround wording slot, bracketed. Never a promised day count. |
| `format` | `physical`, `pdf` or `both`. |
| `markets` | Region codes where the document is offered; each must exist in `_core/regions/`. |

## Deposits — `deposits.json`

Deposit product terms, one product per market. The tenure options are sample menus; the indicative
rate and the early-withdrawal rule are bracketed slots.

| Field | Meaning |
|---|---|
| `id` | Stable key, `ae-fixed-standard` style. |
| `name` | The product name as the customer sees it. |
| `market` | The region code; must exist in `_core/regions/`. |
| `currency` | ISO 4217 code, equal to the market profile's `currency.code`. |
| `tenureOptions` | Non-empty list of `{id, label, years, months, days}`, each a positive term. |
| `indicativeRate` | Indicative rate slot, bracketed. Never a rate in the data. |
| `earlyWithdrawal` | Early-withdrawal wording slot, bracketed. Never a penalty in the data. |

## Limits — `limits.json`

Limits configuration per market, segment and channel. Every figure is a sample and the file says so in
its `note`; a screen never prints "sample" beside a figure.

| Field | Meaning |
|---|---|
| `id` | Stable key, `IN-RETAIL-UPI` style. |
| `market` | Region code; must exist in `_core/regions/`. |
| `segment` | One of the market's segments (`retail`, `sme`, `corporate`, `private`, `islamic`, `government`, `nri`). |
| `channel` | A rail code from the market's profile (`upi`, `uaefts`, `sarie`, …) or `branch`, `online`, `cheque`. |
| `currency` | ISO 4217 code, equal to the market profile's `currency.code`. |
| `perTransaction`, `daily`, `channelCap` | Sample limits in the market's currency; `perTransaction` ≤ `daily` ≤ `channelCap`. |

## Personas — `personas.json`

Six personas: `retail`, `sme`, `corporate`, `maker`, `checker` and `ops`, the last three for the
maker/checker workflow. Capabilities are sample strings, not an access model.

| Field | Meaning |
|---|---|
| `id` | Stable key: `retail`, `sme`, `corporate`, `maker`, `checker`, `ops`. |
| `name` | The persona's name. |
| `segment` | One of the market segments, `corporate` for the maker, checker and ops roles. |
| `role` | `customer`, `maker`, `checker` or `ops`; matches the roles a workflow names. |
| `description` | One sentence on who the persona is. |
| `can` | Non-empty list of sample capabilities, in plain words. |
| `markets` | Region codes where the persona applies; each must exist in `_core/regions/`. |

## Workflows — `workflows.json`

The workflow definitions the approvals and workflow-history templates follow.
`corporate-payment-approval`: draft, submitted, checker review, returned, operations release, released
and rejected, with three stages (maker, checker, operations) and a transition for every move.

| Field | Meaning |
|---|---|
| `id` | Stable key, `corporate-payment-approval` style. |
| `name`, `description` | What the workflow is, in plain words. |
| `markets` | Region codes where the workflow runs; each must exist in `_core/regions/`. |
| `roles` | Roles that act in the workflow; each must be a persona `id` (`maker`, `checker`, `ops`). |
| `states` | List of `{id, name, terminal}`. Unique ids; at least one terminal state. |
| `stages` | Ordered list of `{id, order, name, role, slaHours}`. `order` runs 1..N with no gaps; `role` must be in `roles`; `slaHours` a positive whole number of hours. |
| `transitions` | List of `{id, from, to, action, roles, slaHours}`. `from` and `to` must be states; every role must be in `roles`; `slaHours` a positive whole number. |
| `slaWording` | The SLA wording slot, bracketed; the bank supplies the service commitment text. |


## Rules the templates follow
1. A beneficiary picker shows `name` first and `account` last four digits second, never the full IBAN in
   a list. The full value appears on the confirmation screen, where the customer checks it.
2. A corporate beneficiary is never shown without its bank, because two companies can share a name.
3. A biller with no logo renders initials; a biller with no `savedByUser` never appears in the "pay again"
   list.
4. Every amount in these screens is formatted by `Atlas.format.moneySymbol`, so a KWD biller shows three
   decimals and the market's own mark or code.
5. A fee, rate, turnaround, early-withdrawal rule or SLA is always shown as a bracketed slot, never
   asserted by the template; a sample figure (an amount, a limit, a date) carries no "sample" label.
