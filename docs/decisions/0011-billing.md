# 0011. Billing: rate cards here, documents in Trade

Status: Accepted, 2026-12-15

## Context

The pilot is paid. The fee is a percentage of the agreed first month's salary, by role level band. There is a default
for every client, and some clients get their own rates for a period. Invoices, payments, tax withheld by the payer and
what is still owed are the same documents every company product needs. The company's library for them, Trade, lives
inside Martreza today and has not yet moved to Trivium-Marvels.

## Decision

- **`billing` owns the recruitment rules:**
  - rate cards: a default card with a percentage per level band, and a client's own card for a stated period that
    overrides some or all of it (BR-11);
  - the fee, worked out once when the hire is confirmed and frozen on the placement, with the card line it came from;
  - deposits, set per client from a default, and waived during the pilot;
  - when to invoice: by the finance officer, or on the start date, per client (OP-33).
- **Trade owns the documents:** invoices, corrections, settlements (by money, by tax withheld or by a write-off),
  cancellations and what is still owed, with gapless numbering. `billing` calls it.
- **`trivium-tax-figures` works out VAT; `trivium-document` prints the invoice.**
- **Trade is taken once it moves to Trivium-Marvels.** So the invoice documents come in the last slice, Bill. Rate
  cards and frozen fees come earlier, with the hires they belong to.
- **If Trade arrives late,** invoices can be issued elsewhere for a while and brought into Trade later as "brought
  forward" documents. The frozen fees are kept either way.

## Consequences

Good:

- A rate change never changes a past fee.
- One set of document rules for every company product, kept right in one place.
- Registering invoices with the tax authority can be switched on through Trade, if required.

Bad:

- Invoicing depends on another product's library moving first.
- Two modules meet at every invoice: `billing` decides, Trade records.
