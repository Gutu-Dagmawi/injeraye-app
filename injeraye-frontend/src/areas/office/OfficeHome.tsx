import type { Language } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { EmptyState } from "@/ui/content";
import { officeMessages } from "./messages";
import styles from "./officeShell.module.css";

/** The office's first page. It holds no work yet: each part of the office arrives as its screen is built. */
export function OfficeHome({ language }: { readonly language: Language }) {
  const t = officeMessages.translator(language);
  return (
    <div className={cx(styles.content)}>
      <div className={cx(styles.intro)}>
        <h1 className={cx(styles.title)}>{t("office.welcome")}</h1>
        <p className={cx(styles.lead)}>{t("office.welcome.lead")}</p>
      </div>
      <EmptyState icon="home" title={t("office.empty.title")}>
        {t("office.empty.body")}
      </EmptyState>
    </div>
  );
}

/** The browser tab's title for the office's first page. */
export function officeHomeTitle(language: Language): string {
  return officeMessages.translator(language)("office.home.title");
}
