"use client";

import { useState, type ReactNode } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { cx } from "@/ui/classNames";
import { Icon } from "@/ui/icon";
import styles from "./controls.module.css";

/**
 * What a code is made of: the authenticator app's digits, or an emailed code's capitals and digits. An emailed code
 * leaves out the characters easily taken for another (I, L, O, 0 and 1), so the boxes never take one either.
 */
export type CodeCharacters = "digits" | "letters";

/**
 * A code as a person may type or paste it, made into the characters the boxes hold: a space, a dash or a small letter
 * from an email pasted whole is forgiven, and nothing past the last box is kept.
 */
export function normaliseCode(raw: string, characters: CodeCharacters, length: number): string {
  const kept = characters === "digits" ? raw.replace(/[^0-9]/g, "") : raw.toUpperCase().replace(/[^A-HJKMNP-Z2-9]/g, "");
  return kept.slice(0, length);
}

export interface CodeFieldProps
  extends Omit<
    AriaTextFieldProps,
    "className" | "style" | "children" | "value" | "defaultValue" | "onChange" | "type" | "inputMode" | "autoComplete"
  > {
  /** What to enter, shown above the boxes. Words, or a numbered step's words. */
  readonly label: ReactNode;
  /** The two groups of boxes: 3 and 3 for an app's six digits, 4 and 4 for an emailed code. */
  readonly groups: readonly [number, number];
  readonly characters: CodeCharacters;
  /** The characters typed so far, without the dash between the groups. Leave it out for the field to keep its own. */
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
  readonly description?: string;
  /** What went wrong and how to put it right. Shown when the field is invalid. */
  readonly errorMessage?: string;
}

/**
 * A code typed into boxes, in two groups, the way the app or the email shows it. One real input lies over the boxes,
 * so pasting, a phone's one-time-code autofill and a screen reader all meet a single field; the boxes only draw what
 * it holds, and the next box to fill carries the focus.
 */
export function CodeField({ label, groups, characters, value, defaultValue = "", onChange, description, errorMessage, ...rest }: CodeFieldProps) {
  const [first, second] = groups;
  const length = first + second;
  const [own, setOwn] = useState(() => normaliseCode(defaultValue, characters, length));
  const shown = value ?? own;
  const next = Math.min(shown.length, length - 1);
  const box = (index: number) => {
    const character = shown[index] ?? "";
    return (
      <span key={index} className={cx(styles.codeBox, index === next && styles.codeBoxNext)}>
        {character}
        {index === next && character === "" && <span className={cx(styles.codeCaret)} />}
      </span>
    );
  };
  return (
    <AriaTextField
      {...rest}
      value={shown}
      onChange={(raw) => {
        const code = normaliseCode(raw, characters, length);
        setOwn(code);
        onChange?.(code);
      }}
      className={cx(styles.field)}
    >
      <Label className={cx(styles.label)}>{label}</Label>
      <div className={cx(styles.code, length > 6 && styles.codeMany)}>
        <div aria-hidden="true" className={cx(styles.codeBoxes)}>
          {Array.from({ length: first }, (_, index) => box(index))}
          <span className={cx(styles.codeDash)} />
          {Array.from({ length: second }, (_, index) => box(first + index))}
        </div>
        <Input
          className={cx(styles.codeInput)}
          autoComplete="one-time-code"
          inputMode={characters === "digits" ? "numeric" : "text"}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>
      {description !== undefined && (
        <Text slot="description" className={cx(styles.description)}>
          {description}
        </Text>
      )}
      <FieldError className={cx(styles.error)}>
        {({ validationErrors }) => (
          <>
            <Icon name="alert" size="small" />
            {errorMessage ?? validationErrors[0]}
          </>
        )}
      </FieldError>
    </AriaTextField>
  );
}
