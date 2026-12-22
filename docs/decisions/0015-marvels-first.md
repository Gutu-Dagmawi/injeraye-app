# 0015. Marvels first: what another product could use starts in Trivium-Marvels

Status: Accepted, 2026-12-22

## Context

Decision 0001 put injeraye on the company's shared modules, and law 7 says to pull them, never copy them. Neither says
where a *new* piece of shared work begins.

Collect needs much that has nothing to do with recruitment:

- messages by SMS, Telegram and email;
- a record of consent and of terms accepted;
- stored scans of documents;
- tracked links;
- a queue of work items;
- a connector for an SMS provider.

Martreza and DocuMed need the same things, and so will the company's later products. Written inside injeraye, each
would be written again, differently, in the next product.

## Decision

- **The test is "could another Trivium product use it?", not "does a second product need it today?"** If it could, it
  is a marvel. It is born in `trivium-marvels`, released, and pulled here through `trivium-bom`. A marvel born there may
  start below 1.0.0 while its shape is found.
- **Reuse comes before writing.** Before a new module, library or package is started here, the published marvels are
  checked; `trivium-bom` lists them. A marvel that nearly fits is extended in `trivium-marvels`, never wrapped, forked or
  copied here.
- **What stays here is recruitment itself:**
  - requests, role standards and vacancy posts;
  - candidates and screening;
  - introductions and the disclosure rule;
  - placements and the fee rules.

  These are built on marvels, never inside one.
- **The same holds for the frontend.** A package any product's browser could use, such as the IAM session or the
  sign-in calls, is a marvel's TypeScript half (`@trivium-technical-marvels/<marvel>`).
- **injeraye waits for a marvel's release and never builds a stand-in.** Until the release, a slice works on what does
  not depend on it.
- **A new marvel is architectural.** The owner agrees to it first. It is built in its own session and pull request in
  `trivium-marvels`, under that repository's rules, and never edited from this repository. The YouTrack issue that
  needs it names the marvel it waits on.
- **Personal details still have one home (law 2).**
  - A marvel that other modules call keeps no personal details at rest: none in its tables, delivery records or logs.
    A marvel that sends to a person takes an opaque id and asks its host for the address through a port when it sends.
  - A marvel that must keep personal details, such as consent evidence or a scanned ID, is called only from
    `candidates`. It offers a copy and an erasure in its `api`, so `candidates` answers a request for a person's data
    (JS-10) whole. When the first one arrives, `ArchitectureRulesTest` holds that only `candidates` uses it.
- **When it is unclear whether something is recruitment or general, the owner decides.**

### Collect, sorted by this rule

| | What | Marvel |
|---|---|---|
| Reused | The activity log | `trivium-audit` |
| Reused | A business and its sites | `trivium-usm` |
| Reused | Phone codes by Telegram | IAM |
| Reused | Email; words in two languages | `trivium-email`, `trivium-i18n` |
| Reused | Printed forms | `trivium-document` |
| Reused | Phone numbers and other values | `trivium-foundation` |
| New | Messages by SMS, Telegram and email, with a record of delivery | messaging |
| New | The SMS provider | a connector for `trivium-connections` |
| New | Consent and terms accepted, with their evidence | consent |
| New | Stored documents: scans kept safe, each read recorded | documents |
| New | Tracked links and where each arrival came from | links |
| New | A queue of work items, assigned and closed | work queue |
| Stays here | Employers' verification, requests, role standards, posts, candidates, applications, ranking, desk intake | injeraye modules |

The new marvels' names are working names, chosen when each is agreed.

## Consequences

Good:

- The next product starts with messaging, consent and documents already built, tested and released.
- A fix made once reaches every product.
- Each marvel is written for any host, with ports, a test kit and a versioned surface, so its walls are stronger than
  a module's.

Bad:

- A change to a marvel goes through a release cycle before injeraye can use it:
  1. a pull request in `trivium-marvels`;
  2. a tag;
  3. the republish to `trivium-packages`;
  4. a `trivium-bom` bump.
- A marvel follows stricter rules than a module, so it costs more to write: published `api`, `spi` and `event`
  packages, a surface ledger, a fake of every port, and its own schema.
- A marvel cannot use injeraye's words. Anything particular to recruitment reaches it through a port, and getting that
  seam right takes thought.

Considered and set aside:

- Building inside injeraye and moving a module out once a second product needs it. Moving costs more than starting in
  the right place, as Martreza's audit and catalogue showed.
- Copying a module between products. That is ruled out by law 7.
