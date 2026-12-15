# Directory data — billers and beneficiaries

Two catalogues, one shape, sample records only. Nothing here is a real customer's data: the company
and bank names are real, every reference and account number is invented, and each file says so in its
own `note`. Replace them with a bank's export before anyone uses them for real.

## Files

```
_core/directory/billers/ae.json  sa.json  in.json
_core/directory/beneficiaries/ae.json  sa.json  in.json
```

One file per market, `atlas-directory/1`, so a bank's own export can be dropped in beside them without
touching a component.

## Why these are files and not tokens

A biller is a logo, a name and a reference. A beneficiary is a name, an account and a bank. Neither is a
value CSS or Figma can consume, so neither belongs in the token layer; both are catalogues that a screen
reads. The row that shows them already exists: `biller-row` for billers, `entity-option` for
beneficiaries. This folder is only the data.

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

## Rules the templates follow

1. A beneficiary picker shows `name` first and `account` last four digits second, never the full IBAN in
   a list. The full value appears on the confirmation screen, where the customer checks it.
2. A corporate beneficiary is never shown without its bank, because two companies can share a name.
3. A biller with no logo renders initials; a biller with no `savedByUser` never appears in the "pay again"
   list.
4. Every amount in these screens is formatted by `Atlas.format.moneySymbol`, so a KWD biller shows three
   decimals and the market's own mark or code.
