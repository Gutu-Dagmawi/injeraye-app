import { createLanguages, type Bundle, type Catalog, type Translations } from "@gutu-dagmawi/trivium-i18n";

/**
 * injeraye's languages, made once. `index.ts` is the door everything else uses.
 *
 * The engine is the company's shared one, `trivium-i18n`; we keep no copy of it. What lives here is our choice:
 * English is the source every message is written in first, Amharic is the translation, and `en-XA` is the
 * pseudo-language (English made visibly foreign, to show a word still written in code), outside production only.
 * Days and times are read in Addis Ababa.
 */
export const languages = createLanguages({
  source: "en",
  translations: ["am"],
  ...(process.env.NODE_ENV === "production" ? {} : { pseudo: "en-XA" as const }),
  zone: "Africa/Addis_Ababa",
});

/** A language we can write in: English, Amharic, or (outside production) the pseudo-language. */
export type Language = Parameters<typeof languages.formats>[0];

/** A language a person can read: English or Amharic. */
export type RealLanguage = (typeof languages.languages)[number];

/** Every language a person can read, the source first. */
export const LANGUAGES: readonly RealLanguage[] = languages.languages;

/** The language a visitor gets when nothing else says: most of the people we serve read Amharic first. */
export const DEFAULT_LANGUAGE: RealLanguage = "am";

/** The cookie that keeps a person's own choice of language. It holds the language's tag and nothing else. */
export const LANGUAGE_COOKIE = "injeraye-language";

/** The language a switch offers: English on an Amharic page, Amharic on any other. */
export function otherLanguage(language: Language): RealLanguage {
  return language === "am" ? "en" : "am";
}

/** A year, in seconds: how long the language cookie keeps a person's choice. */
const LANGUAGE_COOKIE_AGE = 60 * 60 * 24 * 365;

/**
 * Keeps a person's choice of language in {@link LANGUAGE_COOKIE}, for every page of the site. Runs in the browser,
 * where the person chose; the next request reads it.
 */
export function rememberLanguage(language: RealLanguage): void {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; Path=/; Max-Age=${String(LANGUAGE_COOKIE_AGE)}; SameSite=Lax; Secure`;
}

/**
 * A unit's catalogs, under the unit's own name: its `messages/en.json` and `messages/am.json`. A missing language or
 * id is a compile error.
 */
export function defineMessages<const Source extends Catalog>(
  name: string,
  source: Source,
  translations: Translations<Source, (typeof languages.translations)[number]>,
): Bundle<Extract<keyof Source, string>, Language> {
  return languages.defineMessages(name, source, translations);
}

/** The tags an Accept-Language header asks for, best first: by quality, then in the order written. */
function askedTags(header: string | null | undefined): string[] {
  const asked: { tag: string; quality: number; order: number }[] = [];
  (header ?? "").split(",").forEach((part, order) => {
    const [tag = "", ...params] = part.trim().split(";");
    const trimmed = tag.trim();
    if (trimmed === "" || trimmed === "*") return;
    const q = params.map((p) => /^\s*q\s*=\s*([\d.]+)\s*$/i.exec(p)?.[1]).find((v) => v !== undefined);
    const quality = q === undefined ? 1 : Number(q);
    if (Number.isFinite(quality) && quality > 0) asked.push({ tag: trimmed, quality, order });
  });
  return asked.sort((a, b) => b.quality - a.quality || a.order - b.order).map((a) => a.tag);
}

/** Where a request's language can come from. Telegram's own language joins this list with the Mini App. */
export interface LanguageSources {
  /** The person's own choice, kept in {@link LANGUAGE_COOKIE}. */
  readonly cookie?: string | undefined;
  /** The browser's Accept-Language header. */
  readonly acceptLanguage?: string | null | undefined;
}

/**
 * The language of one request: the person's own choice first, then what their browser asks for, then Amharic.
 * The pseudo-language is answered only outside production, and only when the browser asks for it first.
 */
export function chooseLanguage(sources: LanguageSources): Language {
  const asked = askedTags(sources.acceptLanguage);
  const pseudo = languages.pseudo;
  if (pseudo !== undefined && asked[0]?.toLowerCase() === pseudo.toLowerCase()) return pseudo;
  return languages.pick(sources.cookie, ...asked, DEFAULT_LANGUAGE);
}
