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
  /** One or more short rules, each with its sign; `ok` colours the sign of something done, such as a saved password. */
  readonly items: readonly { readonly icon: IconName; readonly text: ReactNode; readonly tone?: "ok" }[];
  /** `status`: the notice reports what just happened, so a screen reader says it when it appears. */
  readonly role?: "status";
}

/** A quiet line of rules the reader should know, such as what an employer cannot see yet. */
export function Notice({ items, role }: NoticeProps) {
  return (
    <div className={cx(styles.notice)} role={role}>
      {items.map((item, index) => (
        <span key={index} className={cx(styles.noticeItem, item.tone === "ok" && styles.noticeOk)}>
          <Icon name={item.icon} size="small" />
          {item.text}
        </span>
      ))}
    </div>
  );
}

export interface AlertProps {
  /** What went wrong, in one line. */
  readonly title: string;
  /** What it means and what to do now. */
  readonly children?: ReactNode;
}

/**
 * What went wrong with a whole form, such as a refused sign-in, above its fields. A screen reader says it as soon as
 * it appears; a single field's problem is said under that field instead.
 */
export function Alert({ title, children }: AlertProps) {
  return (
    <div role="alert" className={cx(styles.alert)}>
      <Icon name="alert" size="small" />
      <span className={cx(styles.alertWords)}>
        <span className={cx(styles.alertTitle)}>{title}</span>
        {children !== undefined && <span>{children}</span>}
      </span>
    </div>
  );
}

export interface ChecklistProps {
  /** For a field to point at with `aria-describedby`, so a screen reader reads the list with it. */
  readonly id?: string;
  readonly title: string;
  readonly items: readonly { readonly text: string; readonly done: boolean }[];
  /** Words a screen reader says after each item, since the sign alone says it to the eye. */
  readonly doneLabel: string;
  readonly todoLabel: string;
}

/** What something still needs, ticked off as it is met, such as the rules of a new password while it is typed. */
export function Checklist({ id, title, items, doneLabel, todoLabel }: ChecklistProps) {
  return (
    <div id={id} className={cx(styles.checklist)}>
      <span className={cx(styles.checklistTitle)}>{title}</span>
      <ul className={cx(styles.checklistItems)}>
        {items.map((item) => (
          <li key={item.text} className={cx(styles.checklistItem, item.done && styles.checklistDone)}>
            <Icon name={item.done ? "check" : "circle"} size="small" strong={item.done} />
            <span>
              {item.text}
              <span className={cx(styles.unseen)}>{item.done ? doneLabel : todoLabel}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface WordmarkProps {
  /** The product's name, in the reader's language. */
  readonly product: string;
  /** Which part of the product this is, such as the office. */
  readonly place: string;
}

/** The jacaranda flower and the product's name: the top of a page that has no navigation yet. */
export function Wordmark({ product, place }: WordmarkProps) {
  return (
    <span className={cx(styles.wordmark)}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={cx(styles.flower)}>
        <circle cx="12" cy="6.2" r="3.6" />
        <circle cx="17.6" cy="10.3" r="3.6" className={cx(styles.petalLight)} />
        <circle cx="15.5" cy="16.9" r="3.6" className={cx(styles.petalLighter)} />
        <circle cx="8.5" cy="16.9" r="3.6" className={cx(styles.petalLight)} />
        <circle cx="6.4" cy="10.3" r="3.6" className={cx(styles.petalLighter)} />
        <circle cx="12" cy="12" r="2.2" className={cx(styles.flowerHeart)} />
      </svg>
      <span>{product}</span>
      <span className={cx(styles.wordmarkPlace)}>{place}</span>
    </span>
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
export function Monogram({ name, size = "regular" }: { readonly name: string; readonly size?: "regular" | "small" }) {
  return (
    <span aria-hidden="true" className={cx(styles.monogram, size === "small" && styles.monogramSmall)}>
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

export interface EmptyStateProps {
  readonly icon: IconName;
  readonly title: string;
  /** What will appear here, and what brings it. */
  readonly children: ReactNode;
}

/** A place with nothing in it yet: says so plainly, and what will fill it. */
export function EmptyState({ icon, title, children }: EmptyStateProps) {
  return (
    <div className={cx(styles.empty)}>
      <span className={cx(styles.emptyIcon)}>
        <Icon name={icon} />
      </span>
      <span className={cx(styles.emptyTitle)}>{title}</span>
      <span className={cx(styles.emptyBody)}>{children}</span>
    </div>
  );
}
