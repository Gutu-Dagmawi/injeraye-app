import type { Language } from "@/shared/i18n";
import { officeMessages } from "./messages";

/** A placeholder until staff sign-in and the office shell are designed. */
export function OfficeHome({ language }: { readonly language: Language }) {
  const t = officeMessages.translator(language);
  return (
    <main>
      <h1>{t("office.title")}</h1>
    </main>
  );
}
