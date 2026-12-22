# Decision records

One short record per architectural decision: its context, the decision, and what it costs. A record is never edited
once accepted; a new record supersedes it and says so.

| Record | Decision |
|---|---|
| [0001](0001-java-spring-and-the-marvels.md) | The backend is Java and Spring, on the company's shared modules |
| [0002](0002-modular-monolith.md) | One backend and one database, cut into modules with tested walls |
| [0003](0003-one-nextjs-app.md) | One Next.js app with three areas: public, employer and office |
| [0004](0004-public-repo-private-business-docs.md) | The code repository is public; the business documents stay private |
| [0005](0005-packages-registry.md) | Shared modules come from a private registry, read with a read-only token |
| [0006](0006-code-first-openapi.md) | API contracts are generated from the code, committed, and typed into the frontend |
| [0007](0007-json-api.md) | Documents and errors follow JSON:API, through `trivium-api` |
| [0008](0008-amharic-and-english.md) | Amharic and English from the first screen, through `trivium-i18n` |
| [0009](0009-react-aria-and-design-first.md) | React Aria and our own tokens; every UI change is designed first |
| [0010](0010-automation-is-another-actor.md) | Every step is one action; automation is just another actor calling it |
| [0011](0011-billing.md) | Rate cards and frozen fees in `billing`; invoices and payments in Trade |
| [0012](0012-aletcloud-and-the-cost-path.md) | Hosted on AletCloud in Ethiopia, with costs that grow with the service |
| [0013](0013-trunk-based-one-required-check.md) | Trunk-based work, with one required check, `ci-pass` |
| [0014](0014-youtrack.md) | Project tracking lives in YouTrack, never in the repository |
| [0015](0015-marvels-first.md) | What another product could use starts in Trivium-Marvels; published marvels are reused first |
