/**
 * The language engine's door: what a unit, a route or a test may use. Nothing else in `src/` imports the engine
 * (`src/architecture/layers.ts`, ENGINE_ONLY_PACKAGES).
 */
export {
  chooseLanguage,
  defineMessages,
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGES,
  otherLanguage,
  rememberLanguage,
  type Language,
  type LanguageSources,
  type RealLanguage,
} from "./languages";

export { LanguageProvider, Message, useFormats, useTranslator } from "./react";
