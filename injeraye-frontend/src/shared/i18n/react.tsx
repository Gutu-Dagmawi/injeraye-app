"use client";

import { bindReact } from "@gutu-dagmawi/trivium-i18n/react";
import { createContext, use, type ReactNode } from "react";
import { languages, type Language } from "./languages";

/**
 * The reader's language for screens that run in the browser. The root layout chooses it once per request and hands
 * it down; a server component needs none of this and calls a bundle's translator directly.
 */
const LanguageContext = createContext<Language | undefined>(undefined);

export function LanguageProvider({ language, children }: { readonly language: Language; readonly children: ReactNode }) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

function useLanguage(): Language {
  const language = use(LanguageContext);
  if (language === undefined) throw new Error("No LanguageProvider above this screen: the root layout must give one.");
  return language;
}

const hooks = bindReact<Language>({ languages, useLanguage });

/** A bundle's translator in the language above this screen. */
export const useTranslator = hooks.useTranslator.bind(hooks);

/** The formats (days, times, money) of the language above this screen. */
export const useFormats = hooks.useFormats.bind(hooks);

/** A message with rich text: markup in the message becomes the components the screen gives, never HTML. */
export const Message = hooks.Message.bind(hooks);
