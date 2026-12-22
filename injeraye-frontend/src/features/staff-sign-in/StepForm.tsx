"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslator } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { Alert, Steps } from "@/ui/content";
import type { Refusal } from "./api";
import { signInMessages } from "./messages";
import styles from "./staffSignIn.module.css";

export interface StepFormProps {
  readonly title: string;
  readonly lead?: ReactNode;
  /** The first sign-in's place among its three steps. */
  readonly setupStep?: 1 | 2 | 3;
  /**
   * Whether this step was reached from another: focus then moves to its first field (or its heading), so a keyboard
   * and a screen reader follow. The first step a page opens on takes no focus.
   */
  readonly takeFocus: boolean;
  /** Sends the step. A second press of Enter while it is still sending is ignored, so nothing is sent twice. */
  readonly onSubmit: () => void | Promise<void>;
  readonly children: ReactNode;
}

/** One step of the sign-in: its progress, heading and lead, then its fields and actions. */
export function StepForm({ title, lead, setupStep, takeFocus, onSubmit, children }: StepFormProps) {
  const t = useTranslator(signInMessages);
  const headingId = useId();
  const form = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  useEffect(() => {
    if (!takeFocus) return;
    // The first field still to fill: after a saved password, the email is already there and the password is next.
    const inputs = Array.from(form.current?.querySelectorAll<HTMLInputElement>("input") ?? []);
    const target = inputs.find((input) => input.value === "") ?? inputs[0] ?? form.current?.querySelector<HTMLElement>("h1");
    target?.focus();
  }, [takeFocus]);
  return (
    <form
      ref={form}
      noValidate
      aria-labelledby={headingId}
      className={cx(styles.form)}
      onSubmit={(event) => {
        event.preventDefault();
        if (sending.current) return;
        sending.current = true;
        void Promise.resolve(onSubmit()).finally(() => {
          sending.current = false;
        });
      }}
    >
      {setupStep !== undefined && (
        <div className={cx(styles.progress)}>
          <Steps done={setupStep} total={3} />
          <span className={cx(styles.caption)}>{t("sign-in.setup.step", { step: setupStep })}</span>
        </div>
      )}
      <div className={cx(styles.intro)}>
        <h1 id={headingId} tabIndex={-1} className={cx(styles.title)}>
          {title}
        </h1>
        {lead !== undefined && <p className={cx(styles.lead)}>{lead}</p>}
      </div>
      {children}
    </form>
  );
}

/** A refusal that concerns the whole step rather than one field, said above the fields. */
export function RefusalAlert({ refusal }: { readonly refusal: Exclude<Refusal, "reused" | "rules" | "differs" | "email"> }) {
  const t = useTranslator(signInMessages);
  switch (refusal) {
    case "wrong":
      return <Alert title={t("sign-in.wrong.title")}>{t("sign-in.wrong.body")}</Alert>;
    case "expired":
      return <Alert title={t("sign-in.expired.title")}>{t("sign-in.expired.body")}</Alert>;
    case "too-many":
      return <Alert title={t("sign-in.too-many.title")}>{t("sign-in.too-many.body")}</Alert>;
    case "unavailable":
      return <Alert title={t("sign-in.unavailable.title")}>{t("sign-in.unavailable.body")}</Alert>;
  }
}

/** The main button and the links under it. */
export function Actions({ children }: { readonly children: ReactNode }) {
  return <div className={cx(styles.actions)}>{children}</div>;
}

/** Links stacked under the main button, each a full touch target tall. */
export function Links({ children }: { readonly children: ReactNode }) {
  return <div className={cx(styles.links)}>{children}</div>;
}

/** Fields that belong together, such as a new password and its rules. */
export function Group({ children }: { readonly children: ReactNode }) {
  return <div className={cx(styles.group)}>{children}</div>;
}
