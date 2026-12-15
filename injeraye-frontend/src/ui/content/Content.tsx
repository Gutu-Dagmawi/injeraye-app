import type { ReactNode } from "react";
import { cx } from "@/ui/classNames";
import { Icon, type IconName } from "@/ui/icon";
import styles from "./content.module.css";

const TONE_ICON = { ok: "check", warn: "alert", danger: "alert" } as const satisfies Record<string, IconName>;

export interface StatusProps {
  readonly tone: "ok" | "warn" | "danger";
  readonly children: ReactNode;
  /** In place of the tone's own sign, such as a clock for something still awaited. */
  readonly icon?: IconName;
}

/** A state in words with its sign, coloured by its tone: done, waiting or wrong. */
export function Status({ tone, icon, children }: StatusProps) {
  return (
    <span className={cx(styles.status, styles[tone])}>
      <Icon name={icon ?? TONE_ICON[tone]} size="small" strong />
      {children}
    </span>
  );
}

export interface BadgeProps {
  readonly tone: "warn" | "accent";
  readonly children: ReactNode;
  readonly icon?: IconName;
}

/** A short fact that must not be missed, such as a deadline, or a count beside a navigation item. */
export function Badge({ tone, icon, children }: BadgeProps) {
  return (
    <span className={cx(styles.badge, tone === "warn" ? styles.badgeWarn : styles.badgeAccent)}>
      {icon !== undefined && <Icon name={icon} size="small" />}
      {children}
    </span>
  );
}

export interface NoticeProps {
  /** One or more short rules, each with its sign. */
  readonly items: readonly { readonly icon: IconName; readonly text: ReactNode }[];
}

/** A quiet line of rules the reader should know, such as what an employer cannot see yet. */
export function Notice({ items }: NoticeProps) {
  return (
    <div className={cx(styles.notice)}>
      {items.map((item, index) => (
        <span key={index} className={cx(styles.noticeItem)}>
          <Icon name={item.icon} size="small" />
          {item.text}
        </span>
      ))}
    </div>
  );
}

/** A person's initials, from the first letter of each of the first two words of their name, in either script. */
export function initials(name: string): string {
  return name
    .split(/\s+/u)
    .filter((word) => word !== "")
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("");
}

/** A person's initials in bloom. The name is always written beside it, so a screen reader skips it. */
export function Monogram({ name }: { readonly name: string }) {
  return (
    <span aria-hidden="true" className={cx(styles.monogram)}>
      {initials(name)}
    </span>
  );
}

export interface StepsProps {
  readonly done: number;
  readonly total: number;
  /**
   * The same fact in words, such as "Step 2 of 3", read by a screen reader. Leave it out when the words are already
   * written beside the bar.
   */
  readonly label?: string;
}

/** Steps done out of a known number: the steps of a form, or a trust level's place on its ladder. */
export function Steps({ done, total, label }: StepsProps) {
  const naming = label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label };
  return (
    <div className={cx(styles.steps)} {...naming}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={cx(styles.step, index < done && styles.stepDone)} />
      ))}
    </div>
  );
}

/** A raised surface that holds a table or a comparison. */
export function Surface({ children }: { readonly children: ReactNode }) {
  return <div className={cx(styles.surface)}>{children}</div>;
}
