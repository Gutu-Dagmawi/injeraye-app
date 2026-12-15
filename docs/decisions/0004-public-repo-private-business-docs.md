# 0004. A public code repository, with the business documents private

Status: Accepted, 2026-12-15

## Context

On GitHub's free plans, a private repository has limited CI minutes and cannot require a green check before a merge.
A public repository runs CI without a minute limit, can require checks through rulesets, and gets code scanning and
secret scanning for free. The business specification, however, is internal and confidential.

## Decision

- **The code repository, `Gutu-Dagmawi/injeraye-app`, is public**, with a proprietary licence: the source is visible,
  but no right to use it is granted.
- **Its history started fresh,** so the confidential specification never appears in it.
- **The business documents stay private** in `Gutu-Dagmawi/injeraye-business`: the market, the business model, risks,
  open items, the roadmap and the decision log.
- **The requirements** (users, operating concept, requirements, records and measures) live here as
  `docs/requirements.md`, beside the code that meets them. No commercial terms are written in this repository.

## Consequences

Good:

- CI, required checks, auto-merge, code scanning and secret scanning, at no cost.
- Claude and every developer read the requirements next to the code.

Bad:

- Anyone can read the code, the requirements and the CI logs. Security must never depend on the code being secret.
- Everything pushed here is published for good. Making the repository private later does not take it back.
- So three rules hold without exception: no real personal data, no secrets, no business documents. Secret scanning
  and a review before every push guard them.
- If the repository goes private later, CI minutes and branch rules will cost money again.
