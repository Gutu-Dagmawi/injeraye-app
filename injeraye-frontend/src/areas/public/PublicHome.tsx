import type { Language } from "@/shared/i18n";
import { publicMessages } from "./messages";

/** A placeholder until the design is chosen: what the site is, and that it is coming. */
export function PublicHome({ language }: { readonly language: Language }) {
  const t = publicMessages.translator(language);
  return (
    <main>
      <h1>{t("public.title")}</h1>
      <p>{t("public.coming-soon")}</p>
    </main>
  );
}
