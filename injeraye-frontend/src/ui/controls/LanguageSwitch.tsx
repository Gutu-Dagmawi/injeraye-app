"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { rememberLanguage, type RealLanguage } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { Icon } from "@/ui/icon";
import styles from "./controls.module.css";

export interface LanguageSwitchProps {
  /** The language to switch to. */
  readonly to: RealLanguage;
  /** That language's name, written in it, such as "English" on an Amharic page. */
  readonly children: ReactNode;
}

/**
 * Switches the site to the other language and keeps the choice. The page is drawn again in place, so what a person
 * has typed into a form stays.
 */
export function LanguageSwitch({ to, children }: LanguageSwitchProps) {
  const router = useRouter();
  return (
    <AriaButton
      className={cx(styles.button, styles.quiet, styles.languageSwitch)}
      onPress={() => {
        rememberLanguage(to);
        router.refresh();
      }}
    >
      <Icon name="globe" />
      <span lang={to}>{children}</span>
    </AriaButton>
  );
}
