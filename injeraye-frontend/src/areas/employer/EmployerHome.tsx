import type { Language } from "@/shared/i18n";
import { employerMessages } from "./messages";

/** A placeholder until the employer portal is designed. */
export function EmployerHome({ language }: { readonly language: Language }) {
  const t = employerMessages.translator(language);
  return (
    <main>
      <h1>{t("employer.title")}</h1>
    </main>
  );
}
