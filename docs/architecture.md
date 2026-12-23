# Architecture

How injeraye is built, and the rules that keep it that way. [requirements.md](requirements.md) says what the Platform
must do; the [decision records](decisions/README.md) say why each choice below was made. This document describes the
system as designed. A part marked **planned** does not exist yet; the slice that brings it is named beside it.

## 1. What the system is for

injeraye is **not a job board**. It is the workflow and evidence system of a managed placement service: a small team
takes vacancies from verified employers, advertises them without the employer's name, screens the people who apply,
and introduces a short list to each employer. The employer hires directly and pays a fee per hire. Jobseekers never
pay.

Five facts shape everything below:

- **A small team must run many requests fast.** The software succeeds when one or two recruiters can move dozens of
  requests at once, with every hand-off recorded.
- **The fee rests on one record: the introduction.** A fee for a hire within 12 months can be claimed only if the
  introduction was recorded when it happened, with the terms the employer had accepted (CP-05, CP-09).
- **The protection rests on one rule: who sees what, and when** ([Section 5.2](requirements.md#52-what-each-party-sees-and-when)).
  The employer learns more about a candidate only as the process moves on.
- **The lasting asset is the candidate pool and its evidence.** Phase 2, the verified pool, is that asset grown up. A
  consent, a check or an application's source that is not recorded at the moment cannot be rebuilt later.
- **The people we serve use cheap phones, weak 3G and Telegram, and many need a person at a desk.** The public side is
  light and works inside Telegram. The desk is a full entrance, not an extra.

## 2. The shape: one backend, walled modules, one entrance per audience

injeraye is a **modular monolith**: one backend that is deployed as one program, with one database, cut into modules
whose walls the build enforces. A module is a package with one job and its own data. Spring Modulith checks that no
module reaches into another's insides, and the build fails if one does.

Each audience has its own **entrance**: an HTTP surface with its own routes, its own permissions and its own contract.
Entrances call domain modules; they never call each other.

```mermaid
flowchart TB
  subgraph ENT["Entrances"]
    PUB["public: anyone"]
    JSK["jobseeker"]
    EMP["employer"]
    OFF["office: Company staff"]
  end
  subgraph DOM["Domain modules (planned, slice by slice)"]
    EMPL["employers"]
    REQ["requests"]
    POST["postings"]
    CAND["candidates"]
    EVI["evidence"]
    SCR["screening"]
    HIR["hiring"]
    CAS["cases"]
    BIL["billing"]
  end
  subgraph PULL["Shared modules, pulled from Trivium-Marvels"]
    IAM["IAM: sign-in and permissions"]
    MARV["trivium-api, -foundation, -blocks, -i18n, -audit, -tenancy, and more as needed"]
    NEW["new marvels: messaging, consent, documents, links, work queue"]
  end
  CFG["config: wiring and the clock"]
  KER["shared: the kernel"]
  ENT --> DOM
  ENT --> KER
  DOM --> KER
  DOM --> PULL
  CFG -.wires.-> ENT
  CFG -.wires.-> DOM
```

## 3. The module map

### 3.1 The kinds, and what each may use

| Kind | What it is | May use |
|---|---|---|
| **pulled** | A shared module from Trivium-Marvels, or IAM, taken as a dependency | Never edited here |
| **wiring** | `config`: Spring configuration, the clock, IAM's setup, the first-start seed | Everything it wires |
| **kernel** | `shared`: what every module needs about the caller and the act | Pulled modules |
| **entrance** | One audience's HTTP surface: routes, permissions, the answers it may give | Domain modules' published packages and the kernel. **Never another entrance** |
| **domain** | One job, with its own data, born as a clean library | Other domain modules' published packages (`api`, `spi`, `event`), the kernel, pulled modules |

A domain module publishes only three packages: `api` (what others may ask it), `spi` (what it asks of its host) and
`event` (the facts it announces). Everything else inside it is private. IAM's types appear only in `config`; every
other module asks the kernel who is calling.

### 3.2 The modules

| Module | Kind | Holds | Arrives with |
|---|---|---|---|
| `config` | wiring | Spring configuration, the clock in Addis Ababa, IAM's setup, the seed of the first administrator | Ground |
| `shared` | kernel | Who is calling, and on whose behalf | Ground |
| `office` | entrance | The Company staff's routes, under `/api/office/**`. The first is `GET /api/office/me` | Ground |
| `public` | entrance | Routes anyone may call, under `/api/public/**`: open vacancies and the application form. Its package is `publicsite`, because `public` is a word Java keeps for itself | Collect (planned) |
| `jobseeker` | entrance | A signed-in jobseeker's routes, under `/api/jobseeker/**` | Collect (planned) |
| `employer` | entrance | An employer user's routes, under `/api/employer/**` | Shortlist (planned) |
| `employers` | domain | What makes an employer ready for posts (BR-07): its licence and TIN checked, its sites visited, its agreement signed, each a fact written once. The one posting rule (`PostingRule`). The employer and its sites are `trivium-usm`'s businesses and branches | Collect: the facts and the rule are built; the business, its sites and the office's screens arrive with `trivium-usm` |
| `requests` | domain | Requests: the brief, the salary, the number of people, deadlines | Collect (planned) |
| `postings` | domain | Anonymous vacancy posts and the channels they go to; the tracked links come from a marvel | Collect (planned) |
| `candidates` | domain | Candidate profiles, desk intake, the duplicate check, the ready list. **The only home of personal details**; it keeps consent and scans through marvels it alone calls | Collect (planned) |
| `screening` | domain | Applications, the must-have filter, ranking, stages and call notes | Collect (planned) |
| `billing` | domain | Rate cards, the fee frozen at hire, when to invoice; it calls Trade for the documents | Collect, Hire and Bill (planned) |
| `evidence` | domain | Checks (ID, references, originals seen) and the trust level calculated from them | Shortlist (planned) |
| `hiring` | domain | Shortlists, introductions (permanent), interviews, outcomes, placements, guarantee cases | Shortlist and Hire (planned) |
| `cases` | domain | Complaints, safeguarding and data requests | Hire (planned) |
| `standards` | domain | Role standards: what a person in each role and level must know and do | After the pilot (planned) |
| `reports` | domain | The weekly measures and the licence reports | After the pilot (planned) |
| `assessment` | domain | Skills assessment sessions and scores | Phase 2 (planned) |

## 4. The rules

Seven rules decide the rest. Each is held by a test or by the database, not by this text.

1. **Walls are tested.** A module reaches another only through its published `api`, `spi` or `event` packages. Held by
   `ModularityTest` (Spring Modulith) and `ArchitectureRulesTest` (ArchUnit).
2. **The disclosure rule lives in one place, on the server.** What an employer may see is decided by the stage of the
   introduction, in the domain, before an answer is built. The employer entrance can only return the fields that stage
   allows. The screen never hides a field the server sent. See [Section 5](#5-who-sees-what-and-when).
3. **Personal details have one home.** Names, phone numbers, ID numbers and documents are owned by `candidates` alone:
   kept in its schema, or in a marvel only it calls (decision 0015). Every other module holds a candidate id. Every read of personal details is logged. See [Section 6](#6-personal-details-have-one-home).
4. **Facts are written once.** Introductions, consent, evidence, accepted terms, outcomes and frozen fees are never
   edited. A correction is a new record that points to the one it corrects. These are plain tables, not event
   sourcing; the database refuses an update or a delete on them.
5. **Stages are data.** Requests, applications and introductions move through stages stored as data. Phase 2 adds
   Assessed and Verified without touching an existing record (OP-21).
6. **Every outside service sits behind an adapter, fed by an outbox.** SMS, Telegram, Fayda, payments and e-invoicing
   each have one adapter. A message goes out only after the work that caused it was saved: the outbox is a table in the
   same database, written in the same transaction. Changing a provider means writing one new adapter.
7. **The API contract is generated from the code and committed.** Each entrance's OpenAPI file in `contracts/` comes
   from the code. The frontend's types are generated from that file. `ContractSnapshotIT` fails when the code and
   the committed file differ, so a change to the contract is always visible in the pull request.

## 5. Who sees what, and when

The stages and what each party sees are in [requirements Section 5.2](requirements.md#52-what-each-party-sees-and-when).
This is how the system holds them:

- **The domain builds the employer's view.** `hiring` answers an employer's question with a view that already lacks
  what the introduction's stage withholds. A shortlisted candidate's view has a candidate code, a first name, a level,
  an experience summary and the evidence, and nothing else. There is no field to forget to hide.
- **Contact details are released by one act:** the hire confirmed (OP-14). Before it, no route on the employer
  entrance returns a phone number, a surname or a document.
- **Shortlists are view-only.** No employer route exports or downloads them (CP-03). The page draws a watermark with
  the employer's name and the date, from values the server sends.
- **Tests prove absence.** The employer entrance's tests assert that each stage's answer does not contain what the stage
  withholds, not only that it contains what it shows. (Planned with Shortlist.)
- **The introduction is permanent.** Sending a shortlist records one introduction per candidate: the candidate, the
  request, the employer user, the moment and the terms version (CP-05). It can never be edited or deleted.

## 6. Personal details have one home

- **`candidates` is the only module that owns personal details.** It keeps them in its schema, or in a marvel that only
  it calls, which offers a copy and an erasure so a request for a person's data is answered whole (decision 0015).
  Others refer to a person by an opaque id, or by the candidate code an employer sees.
- **Every read of personal details is logged** (NF-07), with who read what and when, in the company's activity log
  (`trivium-audit`), from the first module that keeps them. The log cannot be changed afterwards.
- **What the activity log keeps about people.** It names every actor by an opaque id (`account-<id>`). For the
  Company's staff it also keeps the address they signed in with when they acted, and their staff role, for as long as
  the log is kept, so a reader knows who did what; IAM already holds that address. For anyone else it keeps no name at
  all: a jobseeker's phone number never reaches a table nobody can delete from. It keeps no address or browser of a
  request. How long the log is kept is decided with the retention rules (CR-02).
- **A request to copy or delete a person's data** (JS-10) is answered in one module.
- **Personal details never reach a log line, an error message, a URL or a CI log.** This repository is public, and its
  CI logs are public too.
- **The browser keeps nothing about other people.** The only data kept on a device is a jobseeker's own unfinished
  application, on their own phone, so a dropped connection does not lose it (NF-18).
- **Test data is invented.** No real person's data ever enters the repository.

## 7. Automation is another actor

The rule: **every business step is one action, and automation is just another actor calling it.**

- **One action, one home.** Confirming a placement, issuing an invoice, recording a payment: each is one action in one
  module. It checks the rules, writes the facts and announces what happened as an event.
- **Who triggers it is separate.** Today a person on a screen. Later a scheduled job, a payment provider's callback,
  or another module reacting to an event. The record says which: a named person, or a named automation such as
  `invoice-on-start-date` (OP-32).
- **Every step writes its record in the activity log** (`trivium-audit`), inside the step's `@Transactional`, so the
  record commits with the step or not at all: `trail.record(VERB).by(actor).on(type, id).commit()`.
  - The actor is the `Caller` the step checked, or an `Automation` (`shared`), never looked up again. An automation is
    recorded as the ledger's `SYSTEM`, under its own code.
  - Each module keeps its verbs in an enum of its own that implements `AuditAction`.
  - `commit()` never fails the step: a record that cannot be kept is logged as `AUDIT RECORD LOST`. A read of personal
    details uses `commitOrRefuse()` and is marked as a read (`asRead()`), so the details are never handed out
    unrecorded (NF-07).
  - A record keeps ids and codes only: its resource id, context and failure reason never carry a personal detail,
    because nothing can delete them and its lost-record line reaches the logs.
  - The application can never change or remove a record: its role may only read and add, and the table's triggers
    refuse a change from every role. The database's owner could only by turning the triggers off, which the chain of
    seals made every ten minutes reveals unless the chain is rebuilt too.
- **An action cannot run twice by mistake.** Each carries an idempotency key: a value that marks one intent, so a
  double click, a callback delivered twice, or a person and an automation acting together give one result.
- **When to act automatically is a setting**, with a default and a per-client override (OP-33). Every client starts on
  manual.
- **Modules hear each other through events kept in the database.** Spring Modulith's event publication registry keeps
  each event until every listener has handled it, so a confirmed hire can never fail to reach billing.

| Step | In the pilot: a person | Later: automatic | What stays the same |
|---|---|---|---|
| Hire confirmed | The employer confirms in the portal, or staff confirm after a call | Also closed by the candidate's own Telegram answer | The "confirm placement" action |
| Fee worked out | The system, at confirmation | The same | The rate cards |
| Invoice issued | The finance officer clicks Issue | Issued on the start date | The "issue invoice" action |
| Invoice sent | The finance officer sends it | Sent when issued | `billing`, through the messaging marvel |
| Payment recorded | The finance officer enters the reference and any tax withheld | A payment provider's callback, or a bank statement import | The "record payment" action |
| Overdue | A list | Reminders sent | What is owed |

## 8. Money

The fee is **a percentage of the agreed first month's salary**, taken from a rate card. Amounts and percentages are
data, never code.

- **`billing` owns the recruitment rules** (planned):
  - **Rate cards.** One default card gives a percentage for each level band. A client may have its own card for a
    stated period, which overrides some or all of the default (BR-11).
  - **The frozen fee.** When a hire is confirmed, the fee is worked out once and stored on the placement, with the card
    line it came from. Changing a rate later never changes a past fee.
  - **Deposits.** A deposit rule per client, from a default. Waived during the pilot.
  - **When to invoice.** A per-client setting: by the finance officer, or on the start date.
- **Trade owns the documents** (planned): invoices, corrections, settlements (by money, by tax withheld or by a
  write-off), how much of each settlement went to which invoice, cancellations, what is still owed, and gapless
  numbering. Trade is a library inside Martreza today; injeraye takes it once it moves to Trivium-Marvels. That is why
  billing's documents come in the last slice, Bill.
- **`trivium-tax-figures`** works out VAT, with the working behind each figure. **`trivium-document`** prints the
  invoice, in Ge'ez and Latin script.
- **Withholding** is a settlement in Trade: an employer that pays the fee and keeps back withholding tax hands over a
  certificate, and both settle the invoice.
- **Registering invoices with the tax authority** is possible through Trade's registration hook, if it turns out to be
  required. It stays off until then.

```mermaid
sequenceDiagram
  participant H as hiring
  participant B as billing
  participant T as Trade
  H->>B: PlacementConfirmed (event)
  B->>B: work out the fee from the rate card, and freeze it
  Note over B: the placement is ready to invoice
  B->>T: issue the invoice (a person now, the start date later)
  T-->>B: the invoice number and what is owed
  B->>T: record a payment, and any tax withheld
  T-->>B: what is still owed
```

## 9. Identity and access

- **IAM signs people in.** It is the company's shared sign-in module. Its routes live under `/api/auth/**`.
- **Staff** sign in with an email, a password and a code from an authenticator app. IAM's second factor is required
  for every staff role, because staff see personal details. The screens are at `/office/sign-in`
  (`features/staff-sign-in`): on the first sign-in they set up the app with the code IAM emails, then show the recovery
  codes once. The first administrator chooses a password there with the code the seed emails.
- **Jobseekers** sign in with their phone number and a one-time code, sent by Telegram first and by SMS when the
  number has no Telegram. They have no password. The confirmed phone number is the candidate's key: it is the sign-in,
  the duplicate check and the channel for every update. (Planned with Collect.)
- **Employer users** belong to their organization, which is a business in IAM. They are invited by phone or email.
  (Planned with Shortlist.)
- **The session.** The refresh token lives in an httpOnly cookie that page scripts cannot read. The access token is
  kept in the page's memory only, never in browser storage (`domain/session`). A page renews it from the cookie when
  it opens, and only once at a time, because IAM's refresh token is single-use.
- **The office's door.** A request for an office page without the session cookie is sent to `/office/sign-in` by the
  frontend's proxy (`src/proxy.ts`), with the page to return to. This is a quick first check only: the office shell
  then renews the session and asks `/api/office/me` who is signed in, and every API request is checked on the server.
- **The server decides.** The organization a request acts for comes from the signed-in session, never from the request.
  Permission checks in the browser only shape the screen.
- **Employers are kept apart in the database.** Each employer organization's rows carry its id, and PostgreSQL's
  row-level security refuses another organization's rows (`trivium-tenancy`). A request is bound before any route
  runs (`StaffTenants` in `config`): staff work across every employer, on the root; anyone else is unbound and reads
  no employer's rows, until the employer portal binds its users to their own organization (Shortlist).
- **Who may do what with employers:** account managers and operations leads record employers and verify them
  (`EMPLOYERS_RECORD`, `EMPLOYERS_VERIFY`); recruiters and administrators see them (`EMPLOYERS_READ`). Verifying is
  marked sensitive, because it is what lets posts begin.

## 10. The HTTP surface

- **One origin.** The frontend and the API are served from the same host. Every API route is under `/api`. The
  session cookie is therefore first-party, and no cross-origin rules are needed.
- **Routes:** IAM under `/api/auth/**`; then `/api/public/**`, `/api/jobseeker/**`, `/api/employer/**` and
  `/api/office/**`, one prefix per entrance.
- **Documents and errors** use the company's API standard, JSON:API, through `trivium-api`. IAM's own routes keep
  IAM's error format.
- **Contracts.** springdoc generates one OpenAPI file per entrance from the code, into `contracts/<entrance>.json`. The
  files are committed. The frontend's types are generated from them with `openapi-typescript`.

## 11. The frontend

- **One Next.js app with three areas:** `public` (jobseekers and anyone), `employer` and `office`. One design system
  serves all three (NF-19).
- **The public area is a mobile-first progressive web app**: a website people can add to their home screen. It also
  opens inside Telegram as a Mini App, with the same pages. There is no native app (NF-15).
- **Public pages are built on the server.** They show quickly on 3G and give proper link previews when a vacancy is
  shared on Telegram or Facebook. The apply form works before its scripts finish loading, and a size budget in CI keeps
  the pages light. (Planned with Collect.)
- **Layers.** Folders are layers (`ui`, `shared`, `clients`, `domain`, `features`, `areas`, `app`), and a test refuses an
  import that goes the wrong way.
- **Design first.** Every UI change is first proposed on a design canvas, drawn from the current tokens, and built only
  after it is chosen. Colours, sizes and spacing come only from tokens; a test refuses a raw colour. Components are
  built on React Aria Components, which are unstyled and accessible, and styled with our own tokens. The direction,
  the tokens and the components are in [design.md](design.md).

## 12. Two languages

- **Amharic and English on every screen, message and paper**, through `trivium-i18n`. Its Java half writes what the
  server sends (emails, SMS, printed papers); its TypeScript half writes what the browser shows. Both run the same
  conformance examples, so they say the same thing.
- **Messages live in catalogs beside the code**, in Unicode MessageFormat 2.0. No text a person reads is written in
  code, and no sentence is built from pieces. CI refuses a missing translation, a mismatched placeholder and text
  written in code.
- **Amharic is reviewed by a person.** The catalogs export to a spreadsheet for a native speaker. A release is refused
  until every Amharic message is marked reviewed.
- **Dates and times.** Dates show in the Ethiopian or the Gregorian calendar, as the person chooses (NF-05). An interview
  notice shows the time on the Ethiopian clock beside the international one: 9:00 is **ጠዋት 3:00** on the Ethiopian
  clock, and showing both stops anyone arriving six hours late.
- **Fonts.** Screens use Instrument Sans for Latin and Noto Sans Ethiopic for Ethiopic, served from our own host. The
  Ethiopic file (194 KB) is fetched only for a page with Ethiopic on it, and text shows at once in the phone's own font
  until it arrives, so it never holds up the first view on 3G ([design.md](design.md)). Ethiopic text needs a line
  height of at least 1.5. Printed papers embed Noto Sans Ethiopic through `trivium-document`.
- **Amharic SMS cost more.** An SMS in Amharic uses Unicode, which fits 70 characters per message instead of 160. A
  test checks that each SMS template fits one message in both languages. (Planned with the messaging marvel.)
- **The language comes from Telegram or the browser,** and a person can switch it at any time.

## 13. Time

Business time is Addis Ababa time. One `Clock`, in the `Africa/Addis_Ababa` zone, is injected wherever the time is
needed. The JVM itself runs in UTC, so no library can read another zone by accident. Code never asks for the time
without the clock; a test refuses it.

## 14. Outside services

Each sits behind one adapter, and messages to it wait in the outbox (rule 6).

| Service | For | When |
|---|---|---|
| Telegram | The bot, the channel, the Mini App; sign-in codes through Telegram Gateway (IAM sends them) | Collect (planned) |
| An Ethiopian SMS provider | Sign-in codes for numbers without Telegram, and status messages, with a registered sender name; through a connector for `trivium-connections` | Collect (planned) |
| Email | IAM's own mail, and invoices | Ground (IAM), Bill |
| Fayda (the national digital ID) | Identity checks through its eSignet service | Planned. Until then, staff record an ID check by hand as evidence |
| Payments: bank transfer, Telebirr, CBE Birr | Recording and later receiving fee payments | Bill (recorded by hand); automatic later |
| The tax authority | Registering invoices, only if required | Planned, off until required |

## 15. Data

- **PostgreSQL**, one database. Each module has its own schema.
- **Flyway** runs the migrations. The app's own modules share one migration history. IAM and each shared module keep
  their own.
- **Two database roles.** An owner role runs the migrations. The app runs as a role without `BYPASSRLS`, so row-level
  security always applies to it.
- **One PostgreSQL version everywhere.** It is pinned in one place, and development, CI and production move together.
- **Stored in Ethiopia** (NF-08). Personal data is stored on servers in Ethiopia.

## 16. Hosting and the cost path

injeraye runs on AletCloud, a cloud in Ethiopia, so personal data stays in the country. The cost grows only as the
service does:

1. **Until Collect:** nothing is hosted. Development runs on a laptop; CI runs on GitHub.
2. **Staging, from Collect:** one small virtual machine runs the backend and the frontend in containers behind a proxy
   that handles TLS. Its database is the free PostgreSQL plan, holding invented data only.
3. **Production, at the pilot:** the machine grows, and production runs on it beside staging. Production has its own
   managed PostgreSQL with backups, a storage bucket for scanned documents, and a nightly copy of the database in that
   bucket. Production never shares a database or a bucket with staging.
4. **After launch:** each part grows when measurements say so.

Images are built in CI and are never published to a public registry: the backend image holds the company's private
shared modules. The servers have little bandwidth, which is one more reason to keep public pages small.

## 17. Shared modules

injeraye pulls the company's shared modules and never copies them. When one needs a change, the change is asked for in
its own repository. Anything another product could use starts there as a new marvel, and only recruitment itself is
built here (decision 0015).

| Module | For | Taken |
|---|---|---|
| IAM (`iam-spring-boot-starter`) | Sign-in, sessions, roles, second factor, phone codes, invitations | Ground |
| `trivium-api` | The API standard: JSON:API documents, errors and paging | Ground |
| `trivium-foundation` | Values: money, business dates, Ethiopian phone numbers and TINs | Ground |
| `trivium-blocks` | Building blocks: paging, search, each library's migrations | Ground |
| `trivium-i18n` | The language engine, Java and TypeScript halves | Ground |
| `trivium-audit` | The activity log that cannot be changed. No route reads it yet | Collect |
| `trivium-usm` | A business and its sites: each employer | Collect (planned) |
| `trivium-email` | Email through the outbox | Collect (planned) |
| Messaging (new marvel) | SMS, Telegram and email in both languages, and the record of what was delivered | Collect (planned) |
| An SMS provider's connector (new) | Sends SMS through `trivium-connections` | Collect (planned) |
| Consent (new marvel) | What a person agreed to, which text, when, and the evidence; terms accepted | Collect (planned) |
| Documents (new marvel) | Stored scans, each read recorded, kept for a set time | Collect (planned) |
| Links (new marvel) | Tracked links and where each arrival came from | Collect (planned) |
| Work queue (new marvel) | Items assigned, worked and closed: the desk's intake queue | Collect (planned) |
| `trivium-tenancy` | Which business a thread works for; it keeps each employer's rows apart from Shortlist. Nothing is bound yet | Collect |
| `trivium-document` | Printed papers in Ge'ez and Latin script | With the first printed paper (planned) |
| `trivium-tax-figures` | VAT, with its working | Bill (planned) |
| Trade | Invoices, settlements and what is owed | Bill, once it moves to Trivium-Marvels (planned) |

Their versions come together through `trivium-bom`, which lists a set tested together. IAM's version is pinned on its
own.

## 18. What Phase 2 adds

Phase 2 is an add-on, not a rebuild:

- **`assessment`**, a new module. Assessors score candidates against role standards; each result becomes a new kind of
  evidence. Scoring works offline on a tablet and syncs later (NF-12).
- **New stages**, Assessed and Verified, added as data (rule 5).
- **Matching from the ready list**: a query over `candidates` and `evidence`, which already hold what it needs.
- **New roles**: assessor and verification officer, as IAM roles.
