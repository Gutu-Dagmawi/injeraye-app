import { cookies, headers } from "next/headers";
import { chooseLanguage, LANGUAGE_COOKIE, type Language } from "@/shared/i18n";

/** The language of this request: the person's cookie, then the browser's Accept-Language, then Amharic. */
export async function requestLanguage(): Promise<Language> {
  const [jar, list] = await Promise.all([cookies(), headers()]);
  return chooseLanguage({ cookie: jar.get(LANGUAGE_COOKIE)?.value, acceptLanguage: list.get("accept-language") });
}
