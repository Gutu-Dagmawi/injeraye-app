# Requirements

What the Platform must do: its users, how the service runs, its requirements, its records and its measures.

| Field | Value |
| --- | --- |
| Version | 0.4.0, a draft for review |
| Owner | Company management |
| Source | Sections 1.3, 1.4 and 4 to 8 of the Platform Specification, moved here at version 0.4.0 |

The business case (the market, the business model, risks, open items, the roadmap and the decision log) stays in the
private specification. Section numbers are kept from it, so a reference such as "Section 5.2" or "CP-05" means the
same thing in both. A requirement keeps its ID for life; a removed one is marked Withdrawn, and its ID is never
reused. A change here is a change to the specification's version.

## 1.3 How to read the requirements

- Each requirement has an ID, a statement, a priority and a phase.
- "Shall" means mandatory. "Should" means expected unless there is a recorded reason. "May" means optional.
- Priority uses MoSCoW: Must, Should, Could, Won't (this release).
- Phase: P1 is curated hiring (launch). P2 is the verified pool (later).
- ID prefixes: BR business, JS jobseeker, EM hiring organization, OP back office, CP circumvention protection, NF non-functional, CR compliance. Assumptions use A, risks R, open items O, decisions D.

## 1.4 Definitions

| Term | Meaning |
| --- | --- |
| Company | The licensed business that owns and runs the Platform |
| Platform | The jobseeker web app, employer portal and back-office system together, all delivered through the web with no native mobile app |
| Hiring organization (employer) | A verified business that has signed a service agreement and asks the Company to fill vacancies |
| Jobseeker | A person who applies or registers; called a candidate once screened |
| Request | An employer's need for one or more people in one role, with an agreed brief |
| Vacancy post | The anonymous public advertisement the Company writes for a request |
| Channel | Any place a vacancy post appears: the Platform, its Telegram channel, outside job sites and groups |
| Screening | Checking an application against the request's must-have conditions, then a phone interview |
| Shortlist | The candidates the Company presents to an employer for one request |
| Introduction | The recorded moment a candidate is first shown to an employer |
| Placement | A confirmed hire of an introduced candidate |
| Guarantee | Free replacement when a placed worker leaves or fails during probation |
| Protection period | The 12 months after an introduction during which any hire of that candidate by the employer earns the Company's fee |
| Evidence | A recorded check on a candidate (ID, reference, certificate, original seen at the desk, screening, scorecard, assessment) with its source, date, checker and expiry |
| Trust level | A candidate's standing, calculated from their evidence |
| Role standard | The written description of what a person in a given role and level must know and be able to do |
| Ready list | Screened or verified candidates kept available for future requests |
| Commitment deposit | An upfront payment per request, credited against the placement fee |
| Rate card | The fee percentages for each level band. The default applies to every client unless the client has its own for the period |
| Desk registration | Registration of a jobseeker by Company staff, in person or from documents the jobseeker sends |

Abbreviations: COC certificate of competence; ECA Ethiopian Communications Authority; ETB Ethiopian birr; MoLS Ministry of Labour and Skills; PWA progressive web app, a website people can add to a phone's home screen and use like an app; TIN tax identification number; TVET technical and vocational education and training; VAT value added tax.

## 4. Stakeholders and user roles

The Platform serves three groups directly: jobseekers, hiring organizations and the Company's own team. It works alongside outside channels, partners and regulators.

### 4.1 Stakeholders

| Stakeholder | What they need | How they take part |
| --- | --- | --- |
| Jobseekers | Real jobs, fair treatment, no fees, a record that helps them grow | Use the jobseeker web app and Telegram bot |
| Hiring organizations | Reliable staff, quickly, with low turnover, at a fair price | Use the employer portal; sign the service agreement |
| Company management | A profitable, trusted service | Own this document |
| Company operations team | Clear processes and tools | Use the back office |
| Outside channels (job sites, Telegram and Facebook groups) | Content and traffic | Carry vacancy posts |
| Training providers (TVET colleges, universities, private schools) | Employment for their graduates | Send candidates; partners in Phase 2 |
| Ministry of Labour and Skills | Licence compliance, fair recruitment | Regulator; receives licence reports |
| Ethiopian Communications Authority | Lawful handling of personal data | Regulator under Proclamation 1321/2024 |
| FaydaVerse (national digital ID) | Identity verification | Service provider |
| Payment providers (banks, Telebirr, CBE Birr) | Payments | Service providers |
| Sector bodies (Ethiopian Hotel and Tourism Employers Federation, Sector Skills Body) | A better-skilled workforce | Partners, mainly in Phase 2 |

### 4.2 User roles in the system

| Role | Phase | Main tasks |
| --- | --- | --- |
| Jobseeker | P1 | Apply, keep a profile, follow status, answer check-ins, report problems |
| Employer user | P1 | Submit requests, review shortlists, give interview outcomes, confirm hires, see invoices |
| Employer administrator | P1 | Manage the organization's users, sites and agreement |
| Recruiter | P1 | Write posts, screen, shortlist, book interviews, follow up, handle replacements |
| Desk officer | P1 | Register walk-in jobseekers and documents sent in, record consent, scan and return originals |
| Account manager | P1 | Onboard and verify employers, take requests, run account reviews |
| Finance officer | P1 | Deposits, invoices, collections, receipts |
| Operations lead | P1 | Priorities, quality, complaints, licence records, reports |
| System administrator | P1 | Users, permissions, settings, role standards, channels |
| Verification officer | P2 | Identity, certificate and reference checks at scale |
| Assessor | P2 | Skills assessments and scores |

In Phase 1 one person may hold several roles, and recruiters may run the desk. The system shall still keep the roles separate for permissions and records.

## 5. Operating concept

In Phase 1 every request moves through six steps, and the Company controls each hand-off between employer and candidate until the hire is confirmed.

Steps 1 to 6 run from launch. Phase 2 inserts its steps just before shortlisting (Section 5.5).

### 5.1 Phase 1 flow

1. **Request.** The employer submits a request on the portal, or the Company builds it after a call or visit. The brief includes the salary. Before the first post, the employer is verified and the service agreement is signed. The commitment deposit is invoiced unless waived.
2. **Curate and post.** A recruiter writes an anonymous post from the role template, under the Company's brand and licence number. It goes on the Platform and the Telegram channel first, then on outside channels. Each channel gets its own tracked link back to the application form.
3. **Collect applications.** Applicants use a short, phone-friendly form in Amharic or English. People less at ease with technology can register at the Company's desk instead, in person or by sending their documents; staff build the profile, and consent is given on a signed form. The online form asks must-have questions and records consent. Every applicant gets an automatic reply and becomes a lasting candidate record.
4. **Screen.** The system filters on must-have answers and ranks the rest. A recruiter reviews the top applicants and phones them. Guest-facing roles may ask for a short voice or video note. Shortlisted candidates get a Fayda ID check and two reference calls.
5. **Shortlist and interview.** The employer sees three to five candidates per opening in the portal. The Company books every interview. The employer interviews, runs a practical test with the Company's scorecard and records an outcome for each candidate.
6. **Hire, invoice, guarantee.** Both sides confirm the hire on the Platform, and contact details are released. The Company invoices on the start date, checks in during probation and replaces free if needed.

### 5.2 What each party sees, and when

| Stage | The candidate sees | The employer sees |
| --- | --- | --- |
| Public post | Role, sub-city, type of employer (e.g. "4-star hotel"), salary, the Company's licence number | — |
| Applied and screened | Their own status | Nothing |
| Shortlisted | "Shortlisted for a 4-star hotel in Bole" | Candidate code, first name, level, experience summary, evidence; no phone, surname or documents |
| Interview booked | Employer name, address and time, sent by the Company | Full name for the gate list; still no phone |
| Hire confirmed | Contract support from the Company | Phone number and documents |

### 5.3 Protection against going around the Company

Going around the Company cannot be made impossible, so the Platform makes it hard, visible, costly and not worth it. Requirements CP-01 to CP-11 put these five layers into effect.

| Layer | What it does |
| --- | --- |
| Hide | Anonymous posts, candidate codes, information released step by step, view-only watermarked shortlists |
| Control | The Company books interviews; employers must record outcomes; a permanent introduction record |
| Contract | Fee for any hire of an introduced candidate within 12 months; double-fee penalty; exclusive posting; commitment deposit |
| Detect | Telegram check-ins with introduced candidates for 12 months; alerts on employers who interview often but rarely report hires |
| Make paying better | Guarantee only for hires made through the Company; fast, screened shortlists; candidates gain a placement record and support |

The Company never charges candidates and never restricts where they may work. All pressure falls on the employer, who signed the agreement.

### 5.4 Back-office processes

| Process | Owner in Phase 1 | Output |
| --- | --- | --- |
| Employer onboarding | Account manager | Verified organization, signed agreement |
| Request intake | Account manager or recruiter | Approved brief, deposit invoice |
| Post writing and publishing | Recruiter | Posts on all chosen channels |
| Application handling | System, then recruiter | Ranked applicants |
| Desk registration and document intake | Desk officer or recruiter | Staff-registered candidates, scanned documents, signed consent |
| Screening | Recruiter | Screened candidates with notes |
| Light verification | Recruiter | ID and reference evidence |
| Shortlisting and introduction | Recruiter | Logged introductions |
| Interview booking | Recruiter | Confirmed interviews |
| Placement | Recruiter | Confirmed hire; reminder that contract and probation must be in writing |
| Rate cards | Account manager, approved by management | The default rate card and each client's own |
| Invoicing and collection | Finance officer | Invoices, receipts, overdue list |
| Aftercare and guarantee | Recruiter | Check-in records, replacement cases |
| Candidate check-ins (12 months) | System | Outcome confirmations, alerts |
| Complaints and safeguarding | Operations lead | Resolved cases, employer actions |
| Fraud control | Operations lead | Flags and blocks |
| Data protection | Operations lead | Consent records, access reviews, deletions |
| Licence records and reports | Operations lead | Reports to the Ministry of Labour and Skills |
| Role standards upkeep | Operations lead | Versioned standards, templates, scorecards |
| Reporting | Operations lead | Weekly measures (Section 8) |

### 5.5 Phase 2 additions

- **Assessment.** Role standards become scoring guides. A half-day session covers an ID check with photo, a knowledge quiz, a practical station, a language check and a guest-handling role-play. Levels are Not yet, Entry, Skilled and Senior. Results stay valid for 12–18 months.
- **Separation of duties.** Only assessors set scores, with a reason recorded. Assessors are not told the target employer and step aside when they know a candidate. About one assessment in ten is scored twice.
- **Full verification** for everyone entering the ready list.
- **Matching from the ready list.** Requests are filled from the ready list first; posts only fill gaps.
- **Hiring days** at the Company's or a partner's venue for bulk and opening projects.
- **New roles:** assessor and verification officer.

## 6. Requirements

The Platform has 110 requirements in seven groups: 102 apply at launch (P1) and 8 in Phase 2 (P2). Each requirement uses "shall" for mandatory, "should" for expected and "may" for optional.

### 6.1 Business requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| BR-01 | The Company shall operate as a licensed placement service in which employers hire workers directly. | Must | P1 |
| BR-02 | The Company shall not charge jobseekers any fee, directly or indirectly. | Must | P1 |
| BR-03 | The Company shall earn a placement fee per confirmed hire: a percentage of the agreed first month's salary, taken from the client's rate card for the role's level band. | Must | P1 |
| BR-04 | The Company shall take a commitment deposit on every request, credited against placement fees, with the deposit set per client from a default. Deposits are waived for every client during the pilot. | Must | P1 |
| BR-05 | The Company should offer opening and bulk projects, priced per project with a deposit and volume per-hire fees. | Should | P1 |
| BR-06 | The Company shall give one free replacement for a placement that ends during probation. | Must | P1 |
| BR-07 | The Company shall post vacancies only for verified employers with a signed service agreement. | Must | P1 |
| BR-08 | The Company shall run a pilot with founding partners before public launch. | Must | P1 |
| BR-09 | The Company shall move to Phase 2 only when the switch criteria in Section 10 are met. | Must | P2 |
| BR-10 | The Company may charge a higher fee for verified candidates. | Could | P2 |
| BR-11 | The Company shall keep a default rate card that gives a percentage for each level band, and may give a client its own rate card for a stated period that overrides some or all of it. A placement's fee shall be worked out when the hire is confirmed, and shall never change afterwards. | Must | P1 |

### 6.2 Jobseeker requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| JS-01 | Jobseekers shall be able to browse and search open vacancy posts without an account. | Must | P1 |
| JS-02 | Jobseekers shall be able to apply from a phone, on the web or through the Telegram bot, in Amharic or English, in under 5 minutes. | Must | P1 |
| JS-03 | An application shall create a lasting candidate profile that is reused for later applications. | Must | P1 |
| JS-04 | Jobseekers shall give explicit consent to data use, and to sharing their profile with employers, before applying. | Must | P1 |
| JS-05 | Jobseekers shall receive an automatic acknowledgment and a status update at each stage. | Must | P1 |
| JS-06 | Jobseekers shall be able to update their profile, availability and preferences, and withdraw an application. | Must | P1 |
| JS-07 | Jobseekers should be able to send a short voice or video note when a post asks for one. | Should | P1 |
| JS-08 | Jobseekers shall learn the employer's name and address only when an interview is booked. | Must | P1 |
| JS-09 | Jobseekers shall be able to report a problem with an employer or a job, such as unpaid wages, harassment or a job that differs from the post. | Must | P1 |
| JS-10 | Jobseekers shall be able to ask for a copy of their personal data or its deletion. | Must | P1 |
| JS-11 | A jobseeker's profile should show their trust level and evidence, such as "ID checked" or "Passed probation". | Should | P1 |
| JS-12 | Jobseekers should receive job alerts that match their profile. | Should | P1 |
| JS-13 | Jobseekers shall be able to book a skills assessment and see their results and feedback. | Must | P2 |
| JS-14 | Jobseekers shall be able to register at the Company's desk in person, or by sending their documents by Telegram, email or hand delivery, and have staff build their profile for them. | Must | P1 |
| JS-15 | A jobseeker registered by staff shall receive their candidate code and every status update by SMS or phone call. | Must | P1 |
| JS-16 | A jobseeker registered by staff should be able to take over their profile later in the web app or Telegram bot, using their phone number. | Should | P1 |

### 6.3 Hiring organization requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| EM-01 | An employer shall be able to submit a request on the portal; the Company shall be able to enter a request on the employer's behalf. | Must | P1 |
| EM-02 | A request shall record role, number of people, level, start date, salary and benefits, shifts, location, transport and meals, and interview availability. A request without a salary shall not be accepted. | Must | P1 |
| EM-03 | An employer shall accept the current service terms in the portal before seeing any candidate. | Must | P1 |
| EM-04 | An employer shall see shortlists view-only: candidate code, first name, level, experience summary and evidence, with no phone, surname or documents until a hire is confirmed. | Must | P1 |
| EM-05 | An employer shall be able to propose interview times; the Company shall confirm them and notify the candidate. | Must | P1 |
| EM-06 | An employer shall record an outcome for every introduced candidate within 5 working days of the interview. | Must | P1 |
| EM-07 | An employer shall confirm a hire in the portal with start date and agreed salary. | Must | P1 |
| EM-08 | An employer shall be able to ask for a replacement under the guarantee. | Must | P1 |
| EM-09 | An employer shall see its requests, introductions, deposits, invoices and payments. | Must | P1 |
| EM-10 | An employer should be able to open the Company's practical-test scorecard for a role and enter scores. | Should | P1 |
| EM-11 | An employer with several sites or users should be able to manage them under one organization account. | Should | P1 |
| EM-12 | An employer may rate the service and each placement. | Could | P1 |

### 6.4 Back-office requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| OP-01 | The system shall record and verify employer details: trade licence, TIN, contacts, site visit result and agreement status. | Must | P1 |
| OP-02 | The system shall keep a versioned library of role standards by role and level, used to generate post templates, screening questions and scorecards. | Must | P1 |
| OP-03 | The system shall track each request's status and shortlist deadline, and alert the recruiter before a deadline is missed. | Must | P1 |
| OP-04 | Recruiters shall create vacancy posts from templates; the system shall flag identifying details before a post is published. | Must | P1 |
| OP-05 | The system shall publish posts to the Platform and its Telegram channel, and produce a tracked link for each outside channel. | Must | P1 |
| OP-06 | The system shall record the source channel of every application and the cost of each channel post. | Must | P1 |
| OP-07 | The system shall filter applications on must-have answers and rank the rest. | Must | P1 |
| OP-08 | Recruiters shall record phone-screen notes and outcomes against the candidate. | Must | P1 |
| OP-09 | The system shall request Fayda identity verification for a candidate and store the result as evidence. | Must | P1 |
| OP-10 | The system shall record reference and certificate checks as evidence, with source, date, checker and expiry. | Must | P1 |
| OP-11 | The system shall calculate each candidate's trust level from their evidence. | Must | P1 |
| OP-12 | Recruiters shall build shortlists; sending a shortlist shall create an introduction record for each candidate. | Must | P1 |
| OP-13 | The system shall manage interview booking and send the details to both parties by Telegram, SMS or email. | Must | P1 |
| OP-14 | The system shall create a placement when a hire is confirmed, and only then release contact details to the employer. | Must | P1 |
| OP-15 | The system shall issue deposit and fee invoices with VAT and TIN, record payments and track overdue amounts. | Must | P1 |
| OP-16 | The system shall schedule aftercare check-ins at week 1, month 1 and the end of probation, and open replacement cases. | Must | P1 |
| OP-17 | The system shall keep strong candidates who were not hired on the ready list, tagged by role and level. | Must | P1 |
| OP-18 | The system shall manage complaint cases with status, owner, actions and outcome, and allow an employer to be suspended. | Must | P1 |
| OP-19 | The system shall produce the records and reports the Company's licence requires (see O-01). | Must | P1 |
| OP-20 | The system should show the weekly measures in Section 8. | Should | P1 |
| OP-21 | Hiring stages shall be configurable, so Phase 2 stages can be added without changing existing records. | Must | P1 |
| OP-22 | The system shall support assessment sessions: scheduling, check-in with ID and photo, tablet scoring against role standards, levels and feedback. | Must | P2 |
| OP-23 | Only assessors shall create or change assessment scores, with a reason recorded; assessors shall not see the target employer. | Must | P2 |
| OP-24 | The system should select about 10% of assessments for second scoring and report agreement rates. | Should | P2 |
| OP-25 | Recruiters shall be able to fill requests directly from the ready list. | Must | P2 |
| OP-26 | Staff shall be able to create and update a candidate profile on a jobseeker's behalf, recording who registered them and how (desk, documents sent, phone). | Must | P1 |
| OP-27 | For a staff-registered candidate, the system shall record consent as a scanned signed form or a confirming SMS reply before the profile is used or shared. | Must | P1 |
| OP-28 | The system shall keep an intake queue for documents received by Telegram, email or hand delivery; each item shall be assigned, processed and closed. | Must | P1 |
| OP-29 | The system shall check for an existing candidate by phone number and Fayda number before creating a new profile. | Must | P1 |
| OP-30 | Staff should be able to record "original seen" evidence when a jobseeker shows original certificates or experience letters at the desk. | Should | P1 |
| OP-31 | Staff should be able to apply a staff-registered candidate to an open vacancy on their behalf, with the candidate's agreement recorded. | Should | P1 |
| OP-32 | Every business step shall be one action that a person or an automation can trigger, and the record shall say which person or which automation acted. | Must | P1 |
| OP-33 | For each client, fee invoices shall be issued either by the finance officer or automatically on the start date, by a setting with a default. | Must | P1 |

### 6.5 Circumvention protection requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| CP-01 | Vacancy posts shall not show the employer's name, logo, photos or any other identifying detail. | Must | P1 |
| CP-02 | Each candidate shall have a candidate code; employers shall see only the code, first name and summary until a hire is confirmed. | Must | P1 |
| CP-03 | Shortlists shall be view-only, with no download or export, and watermarked with the employer's name and the date. | Must | P1 |
| CP-04 | The system shall show three to five candidates per opening by default; more on request, each one logged. | Must | P1 |
| CP-05 | Every introduction shall be logged with employer, candidate, employer user, date, time and terms version; the log shall not be editable or deletable. | Must | P1 |
| CP-06 | An employer with overdue interview outcomes shall not be able to open new requests. | Must | P1 |
| CP-07 | The system shall ask introduced candidates, at set intervals for 12 months, whether they started work with that employer. | Must | P1 |
| CP-08 | The system should flag employers whose interview-to-hire ratio is unusually low for review. | Should | P1 |
| CP-09 | The service agreement shall include: a fee for any hire of an introduced candidate within 12 months, in any role, at any site or related company, through any channel; a double-fee penalty for undisclosed hires; and exclusive posting while a request is open. | Must | P1 |
| CP-10 | The guarantee shall apply only to placements confirmed through the Platform. | Must | P1 |
| CP-11 | The Company shall not restrict candidates' freedom to work for any employer. | Must | P1 |

### 6.6 Non-functional requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| NF-01 | All user screens and messages shall be available in Amharic and English. | Must | P1 |
| NF-02 | Jobseeker features shall work on low-cost Android phones; the application form shall load within 5 seconds on a 3G connection. | Must | P1 |
| NF-03 | Applying, status updates and check-ins shall be available through a Telegram bot. | Must | P1 |
| NF-04 | Key messages shall also go by SMS to candidates without Telegram, including everyone registered at the desk. | Must | P1 |
| NF-05 | Dates should be shown in the Ethiopian or Gregorian calendar, as the user chooses. | Should | P1 |
| NF-06 | Public and portal services should be available 99.5% of each month. | Should | P1 |
| NF-07 | Access shall be role-based; staff see only what their role needs, and every access to candidate data is logged. | Must | P1 |
| NF-08 | Personal data shall be stored on servers in Ethiopia, and transferred abroad only as the law allows. | Must | P1 |
| NF-09 | Data shall be encrypted in transit and at rest. | Must | P1 |
| NF-10 | Data shall be backed up daily, and a restore tested every quarter. | Must | P1 |
| NF-11 | Introductions, evidence, scores, fee changes and terms acceptances shall be kept in an audit trail that cannot be changed. | Must | P1 |
| NF-12 | Assessment scoring shall work offline on a tablet and sync when connected. | Must | P2 |
| NF-13 | Employers shall be able to pay by bank transfer, Telebirr or CBE Birr. | Must | P1 |
| NF-14 | Screens should use plain words and readable text sizes, and support screen readers where practical. | Should | P1 |
| NF-15 | The jobseeker side shall be a mobile-first progressive web app that people can add to their home screen; no native mobile app is built in Phase 1. | Must | P1 |
| NF-16 | The employer portal and the back office shall be a responsive web app, designed for desktop and laptop use and usable on tablets and phones. | Must | P1 |
| NF-17 | The web app shall work in current Chrome, Safari, Firefox and Edge, and in the in-app browsers of Telegram and Facebook, where many applicants open vacancy links. | Must | P1 |
| NF-18 | The progressive web app should save a partly completed application on the device, so a dropped connection does not lose it. | Should | P1 |
| NF-19 | The jobseeker, employer and back-office views should share one design system, so the Platform looks and behaves the same everywhere. | Should | P1 |

### 6.7 Compliance requirements

| ID | Requirement | Priority | Phase |
| --- | --- | --- | --- |
| CR-01 | The Company shall operate within the conditions of its private employment agency licence. | Must | P1 |
| CR-02 | Personal data processing shall comply with Proclamation No. 1321/2024: lawful basis, consent, purpose and retention limits, data subject rights and breach handling. | Must | P1 |
| CR-03 | No fee shall be charged to jobseekers, in line with ILO Convention No. 181. | Must | P1 |
| CR-04 | The Company shall remind employers that employment contracts and any probation must be in writing, with probation of at most 60 working days (Proclamation No. 1156/2019). | Must | P1 |
| CR-05 | Invoices shall meet tax rules for VAT and TIN. | Must | P1 |
| CR-06 | Vacancy posts should not contain requirements unrelated to the job, such as age, gender or appearance; the policy is open item O-08. | Should | P1 |
| CR-07 | The service agreement and penalty clause shall be reviewed by a lawyer before first use. | Must | P1 |
| CR-08 | Original documents shall be returned to the jobseeker at the same visit; the Company keeps only scans, under the same data protection rules. | Must | P1 |
## 7. Information model

The system keeps 18 core records in Phase 1. Phase 2 adds an assessment record and new evidence types without changing the others.

| Record | What it holds | Linked to |
| --- | --- | --- |
| Organization | Legal name, trade licence, TIN, sites, verification status | Employer users, agreement, requests |
| Employer user | Name, role, contact details, permissions | Organization |
| Service agreement | Terms version, fees, deposit rules, signatures, dates | Organization |
| Rate card | The default, or a client's own: a percentage of the first month's salary for each level band, valid from and to | Organization, when a client's own; placements |
| Request | Role, level, number of people, salary, brief, shortlist deadline, status | Organization; vacancy posts; introductions |
| Vacancy post | Anonymous text, role standard version, status | Request; channel posts |
| Channel post | Channel, tracked link, dates, cost | Vacancy post; applications |
| Candidate | Code, personal details, roles, experience, availability, consent, how and by whom registered | Applications, evidence, introductions, check-ins |
| Application | Answers, source channel, rank, stage | Candidate; request |
| Evidence | Type, result, source, checker, date, expiry, attachment | Candidate |
| Introduction | Candidate, request, employer user, date and time, terms version (permanent) | Interviews; placement |
| Interview | Time, place, attendance, outcome, scorecard | Introduction |
| Placement | Start date, agreed salary, probation end, the fee worked out at confirmation and the rate card it came from, status | Introduction; rate card; invoice; guarantee case |
| Invoice and payment | Deposit or fee, VAT, amounts, status | Organization; request or placement |
| Guarantee case | Reason for leaving, replacement | Placement |
| Check-in | Channel, question, answer, date | Candidate; introduction or placement |
| Complaint | Reporter, subject, status, actions, outcome | Candidate or organization |
| Role standard | Role, level, knowledge and skills, version | Vacancy posts, screening questions, scorecards |
| Assessment (P2) | Session, assessor, scores, level, feedback | Candidate; evidence |

### 7.1 Hiring stages

- Phase 1: Applied → Screened → Shortlisted (introduced) → Interviewed → Hired → Passed probation.
- Phase 2 inserts Assessed and Verified after Screened, and adds a second entry: Matched from the ready list.

### 7.2 Trust levels

A candidate's trust level is calculated from evidence, never set by hand: Applied, Screened, ID checked, References checked, Placed, Passed probation. Phase 2 adds Skill assessed, with a level per role.

## 8. Success measures

The Company tracks ten measures every week from the pilot onward. Targets are set after the pilot, once the baseline is known (O-06).

| Measure | How it is calculated |
| --- | --- |
| Time to shortlist | Working days from an approved request to the shortlist |
| Shortlist-to-hire rate | Hires divided by candidates introduced |
| Fill rate | Openings filled by the agreed deadline, divided by all openings |
| Probation retention | Placements still employed at the end of probation, divided by all placements |
| Time to collect | Days from invoice to payment |
| Employer satisfaction | Average rating per closed request |
| Candidate satisfaction | Average rating after the process ends |
| Channel yield | Applications, hires and cost per hire for each channel |
| Ready-list size | Screened candidates available, by role and level |
| Undisclosed hires | Hires found through check-ins that the employer did not report |

Phase 2 adds the assessor agreement rate: the share of double-scored assessments where both assessors give the same level.
