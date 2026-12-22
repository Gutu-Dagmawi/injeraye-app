import { LANGUAGES, type Language } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { Alert, Badge, Checklist, Monogram, Notice, QrCode, Status, Steps, Surface, Wordmark } from "@/ui/content";
import { Button, ChoiceGroup, CodeField, LanguageSwitch, PasswordField, Segmented, TextField, TextLink } from "@/ui/controls";
import styles from "./catalogue.module.css";
import { catalogueMessages } from "./messages";
import { NavigationSample } from "./NavigationSample";

/** The colour tokens, each with the name a person reads. */
const COLOURS = [
  { token: "--colour-surface", name: "catalogue.colour.surface", fill: "var(--colour-surface)" },
  { token: "--colour-ground", name: "catalogue.colour.ground", fill: "var(--colour-ground)" },
  { token: "--colour-text", name: "catalogue.colour.text", fill: "var(--colour-text)" },
  { token: "--colour-text-muted", name: "catalogue.colour.text-muted", fill: "var(--colour-text-muted)" },
  { token: "--colour-line", name: "catalogue.colour.line", fill: "var(--colour-line)" },
  { token: "--colour-field", name: "catalogue.colour.field", fill: "var(--colour-field)" },
  { token: "--colour-accent", name: "catalogue.colour.accent", fill: "var(--colour-accent)" },
  { token: "--colour-accent-text", name: "catalogue.colour.accent-text", fill: "var(--colour-accent-text)" },
  { token: "--colour-accent-tint", name: "catalogue.colour.accent-tint", fill: "var(--colour-accent-tint)" },
  { token: "--colour-accent-wash", name: "catalogue.colour.accent-wash", fill: "var(--colour-accent-wash)" },
  { token: "--colour-ok", name: "catalogue.colour.ok", fill: "var(--colour-ok)" },
  { token: "--colour-warn", name: "catalogue.colour.warn", fill: "var(--colour-warn)" },
  { token: "--colour-danger", name: "catalogue.colour.danger", fill: "var(--colour-danger)" },
] as const;

/** The type sizes, largest first, each with the name a person reads. */
const SIZES = [
  { token: "--font-size-display", name: "catalogue.type.display", style: "display" },
  { token: "--font-size-title-1", name: "catalogue.type.title1", style: "title1" },
  { token: "--font-size-title-2", name: "catalogue.type.title2", style: "title2" },
  { token: "--font-size-title-3", name: "catalogue.type.title3", style: "title3" },
  { token: "--font-size-body", name: "catalogue.type.body", style: "body" },
  { token: "--font-size-label", name: "catalogue.type.label", style: "label" },
  { token: "--font-size-small", name: "catalogue.type.small", style: "small" },
  { token: "--font-size-caption", name: "catalogue.type.caption", style: "caption" },
] as const;

/** Invented codes and an invented authenticator address, to show the code boxes and the square to scan. */
const SAMPLE_APP_CODE = "4829";
const SAMPLE_EMAILED_CODE = "K7QM3XPA";
const SAMPLE_EMAIL = "hana@injeraye.test";
const SAMPLE_OTPAUTH = "otpauth://totp/injeraye:hana%40injeraye.test?secret=JBSWY3DPEHPK3PXP&issuer=injeraye";

/** The sample answer already chosen, to show a selected choice. */
const YEARS_ANSWERED = "one-to-two";

/**
 * Every token and component of the design system on one page, with the words of real screens: what a screen is
 * built from, and the place to see a change to a token before it reaches one.
 */
export function Catalogue({ language }: { readonly language: Language }) {
  const t = catalogueMessages.translator(language);
  const inAmharic = catalogueMessages.translator("am");
  const inEnglish = catalogueMessages.translator("en");
  return (
    <main className={cx(styles.page)}>
      <header className={cx(styles.header)}>
        <h1 className={cx(styles.display)}>{t("catalogue.title")}</h1>
        <p className={cx(styles.intro)}>{t("catalogue.intro")}</p>
      </header>

      <section aria-labelledby="catalogue-colour" className={cx(styles.section)}>
        <h2 id="catalogue-colour">{t("catalogue.colour.title")}</h2>
        <ul className={cx(styles.swatches)}>
          {COLOURS.map((colour) => (
            <li key={colour.token} className={cx(styles.swatch)}>
              <span className={cx(styles.chip)} style={{ background: colour.fill }} />
              <span className={cx(styles.swatchName)}>{t(colour.name)}</span>
              <code className={cx(styles.token)}>{colour.token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="catalogue-type" className={cx(styles.section)}>
        <h2 id="catalogue-type">{t("catalogue.type.title")}</h2>
        <ul className={cx(styles.typeRows)}>
          {SIZES.map((size) => (
            <li key={size.token} className={cx(styles.typeRow)}>
              <span className={cx(styles.typeName)}>
                {t(size.name)}
                <code className={cx(styles.token)}>{size.token}</code>
              </span>
              <span lang="am" className={cx(styles.sample, styles[size.style])}>
                {inAmharic("catalogue.type.sample")}
              </span>
              <span lang="en" className={cx(styles.sample, styles[size.style])}>
                {inEnglish("catalogue.type.sample")}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="catalogue-controls" className={cx(styles.section)}>
        <h2 id="catalogue-controls">{t("catalogue.controls.title")}</h2>
        <div className={cx(styles.grid)}>
          <div className={cx(styles.group)}>
            <h3>{t("catalogue.controls.buttons")}</h3>
            <div className={cx(styles.row)}>
              <Button variant="primary" icon="calendar">
                {t("catalogue.button.primary")}
              </Button>
              <Button variant="secondary" icon="plus">
                {t("catalogue.button.secondary")}
              </Button>
              <Button variant="quiet" icon="sort">
                {t("catalogue.button.quiet")}
              </Button>
            </div>
            <div className={cx(styles.phone)}>
              <Button variant="primary" size="large" wide>
                {t("catalogue.button.large")}
              </Button>
            </div>
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.controls.fields")}</h3>
            <TextField
              label={t("catalogue.field.last-work.label")}
              defaultValue={t("catalogue.field.last-work.value")}
              description={t("catalogue.field.last-work.description")}
              size="large"
            />
            <TextField label={t("catalogue.field.email.label")} type="email" isInvalid errorMessage={t("catalogue.field.email.error")} />
            <TextField label={t("catalogue.field.note.label")} defaultValue={t("catalogue.field.note.value")} multiline rows={3} />
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.controls.codes")}</h3>
            <CodeField label={t("catalogue.code.app")} groups={[3, 3]} characters="digits" defaultValue={SAMPLE_APP_CODE} />
            <CodeField
              label={t("catalogue.code.email")}
              groups={[4, 4]}
              characters="letters"
              defaultValue={SAMPLE_EMAILED_CODE}
              isInvalid
              errorMessage={t("catalogue.code.wrong")}
            />
            <PasswordField
              label={t("catalogue.password.label")}
              autoComplete="new-password"
              showLabel={t("catalogue.password.show")}
              hideLabel={t("catalogue.password.hide")}
            />
            <div className={cx(styles.row)}>
              {LANGUAGES.map((each) => (
                <LanguageSwitch key={each} to={each}>
                  {catalogueMessages.translator(each)("catalogue.language.name")}
                </LanguageSwitch>
              ))}
            </div>
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.controls.choices")}</h3>
            <div className={cx(styles.phone)}>
              <ChoiceGroup
                label={t("catalogue.choice.years.label")}
                defaultValue={YEARS_ANSWERED}
                columns={2}
                size="large"
                choices={[
                  { id: "new", label: t("catalogue.choice.years.new") },
                  { id: "one-to-two", label: t("catalogue.choice.years.one-to-two") },
                  { id: "three-to-five", label: t("catalogue.choice.years.three-to-five") },
                  { id: "over-five", label: t("catalogue.choice.years.over-five") },
                ]}
              />
              <ChoiceGroup
                label={t("catalogue.choice.night.label")}
                isInvalid
                errorMessage={t("catalogue.choice.night.error")}
                columns={2}
                size="large"
                choices={[
                  { id: "yes", label: t("catalogue.choice.night.yes") },
                  { id: "no", label: t("catalogue.choice.night.no") },
                ]}
              />
            </div>
          </div>

          <div className={cx(styles.group, styles.wide)}>
            <h3>{t("catalogue.controls.views")}</h3>
            <Segmented
              aria-label={t("catalogue.segmented.label")}
              defaultSelectedKeys={["screened"]}
              segments={[
                { id: "new", label: t("catalogue.segmented.new"), count: t("catalogue.segmented.count", { count: 12 }) },
                { id: "screened", label: t("catalogue.segmented.screened"), count: t("catalogue.segmented.count", { count: 7 }) },
                { id: "shortlisted", label: t("catalogue.segmented.shortlisted"), count: t("catalogue.segmented.count", { count: 0 }) },
                { id: "not-suitable", label: t("catalogue.segmented.not-suitable"), count: t("catalogue.segmented.count", { count: 19 }) },
              ]}
            />
            <h3>{t("catalogue.controls.links")}</h3>
            <div className={cx(styles.row)}>
              <TextLink href="/design" icon="chevron-left">
                {t("catalogue.link.back")}
              </TextLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="catalogue-content" className={cx(styles.section)}>
        <h2 id="catalogue-content">{t("catalogue.content.title")}</h2>
        <div className={cx(styles.grid)}>
          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.states")}</h3>
            <div className={cx(styles.row)}>
              <Status tone="ok">{t("catalogue.status.ok")}</Status>
              <Status tone="warn" icon="clock">
                {t("catalogue.status.warn")}
              </Status>
              <Status tone="danger">{t("catalogue.status.danger")}</Status>
            </div>
            <div className={cx(styles.row)}>
              <Badge tone="warn" icon="clock">
                {t("catalogue.badge.due")}
              </Badge>
            </div>
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.notices")}</h3>
            <Notice
              items={[
                { icon: "lock", text: t("catalogue.notice.disclosure") },
                { icon: "eye", text: t("catalogue.notice.view-only") },
              ]}
            />
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.people")}</h3>
            <Surface>
              <div className={cx(styles.people)}>
                <span className={cx(styles.person)}>
                  <Monogram name={t("catalogue.sample.candidate")} />
                  <span className={cx(styles.personName)}>{t("catalogue.sample.candidate")}</span>
                </span>
                <span className={cx(styles.person)}>
                  <Monogram name={t("catalogue.sample.applicant")} />
                  <span className={cx(styles.personName)}>{t("catalogue.sample.applicant")}</span>
                </span>
              </div>
            </Surface>
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.problems")}</h3>
            <Alert title={t("catalogue.alert.title")}>{t("catalogue.alert.body")}</Alert>
            <Checklist
              title={t("catalogue.checklist.title")}
              doneLabel={t("catalogue.checklist.done")}
              todoLabel={t("catalogue.checklist.todo")}
              items={[
                { text: t("catalogue.checklist.length"), done: true },
                { text: t("catalogue.checklist.sign"), done: false },
              ]}
            />
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.sign-in")}</h3>
            <Wordmark product={t("catalogue.wordmark.product")} place={t("catalogue.wordmark.place")} />
            <QrCode value={SAMPLE_OTPAUTH} label={t("catalogue.qr.label")} />
          </div>

          <div className={cx(styles.group, styles.wide)}>
            <h3>{t("catalogue.content.navigation")}</h3>
            <NavigationSample
              email={SAMPLE_EMAIL}
              words={{
                nav: t("catalogue.nav.label"),
                product: t("catalogue.wordmark.product"),
                place: t("catalogue.wordmark.place"),
                home: t("catalogue.nav.home"),
                requests: t("catalogue.nav.requests"),
                role: t("catalogue.nav.role"),
                signedIn: t("catalogue.nav.signed-in"),
                language: t("catalogue.language.name"),
                signOut: t("catalogue.nav.sign-out"),
                emptyTitle: t("catalogue.empty.title"),
                emptyBody: t("catalogue.empty.body"),
              }}
            />
          </div>

          <div className={cx(styles.group)}>
            <h3>{t("catalogue.content.progress")}</h3>
            <div className={cx(styles.progress)}>
              <Steps done={2} total={3} />
              <span className={cx(styles.caption)}>{t("catalogue.steps.form")}</span>
            </div>
            <div className={cx(styles.progress)}>
              <Steps done={4} total={6} />
              <span className={cx(styles.caption)}>{t("catalogue.steps.trust")}</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
