import { StaffSignIn } from "@/features/staff-sign-in";
import { otherLanguage, type Language } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { Wordmark } from "@/ui/content";
import { LanguageSwitch } from "@/ui/controls";
import { officeMessages } from "./messages";
import { OFFICE_HOME } from "./routes";
import styles from "./officeSignIn.module.css";

/**
 * The office's front door, as the owner chose it (direction A, "a quiet card"): the wordmark and the language switch
 * above one card on the ground colour. On a phone the card's frame goes, and the form sits on the page.
 */
export function OfficeSignIn({ language }: { readonly language: Language }) {
  const t = officeMessages.translator(language);
  const other = otherLanguage(language);
  return (
    <div className={cx(styles.page)}>
      <header className={cx(styles.bar)}>
        <Wordmark product={t("office.product")} place={t("office.place")} />
        <LanguageSwitch to={other}>{officeMessages.translator(other)("office.language.name")}</LanguageSwitch>
      </header>
      <main className={cx(styles.main)}>
        <div className={cx(styles.card)}>
          <StaffSignIn home={OFFICE_HOME} />
        </div>
      </main>
    </div>
  );
}

/** The browser tab's title for the sign-in page. */
export function officeSignInTitle(language: Language): string {
  return officeMessages.translator(language)("office.sign-in.title");
}
