"use client";

import { useState } from "react";
import {
  Button as AriaButton,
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

export interface PasswordFieldProps extends Omit<AriaTextFieldProps, "className" | "style" | "children" | "type" | "autoComplete"> {
  readonly label: string;
  readonly description?: string;
  /** What went wrong and how to put it right. Shown when the field is invalid. */
  readonly errorMessage?: string;
  /** `current-password` to sign in with one; `new-password` to choose one. */
  readonly autoComplete: "current-password" | "new-password";
  /** The button's words while the password is hidden, and while it shows. */
  readonly showLabel: string;
  readonly hideLabel: string;
  /** `large`: 54px tall, for a phone. */
  readonly size?: "regular" | "large";
}

/** A password field with a button inside it that shows what was typed, so a person can check it before sending. */
export function PasswordField({
  label,
  description,
  errorMessage,
  autoComplete,
  showLabel,
  hideLabel,
  size = "regular",
  ...rest
}: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <AriaTextField {...rest} type={shown ? "text" : "password"} autoComplete={autoComplete} className={cx(styles.field)}>
      <Label className={cx(styles.label)}>{label}</Label>
      <div className={cx(styles.reveal)}>
        <Input
          className={cx(styles.input, styles.inputReveal, size === "large" && styles.inputLarge)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <AriaButton
          className={cx(styles.revealButton)}
          onPress={() => {
            setShown(!shown);
          }}
        >
          <Icon name="eye" size="small" />
          {shown ? hideLabel : showLabel}
        </AriaButton>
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
