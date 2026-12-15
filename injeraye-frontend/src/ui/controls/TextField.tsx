"use client";

import {
  FieldError,
  Input,
  Label,
  Text,
  TextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { cx } from "@/ui/classNames";
import { Icon } from "@/ui/icon";
import styles from "./controls.module.css";

export interface TextFieldProps extends Omit<AriaTextFieldProps, "className" | "style" | "children"> {
  /** What to write, always shown above the field: never a placeholder in its place. */
  readonly label: string;
  /** A hint under the field, such as an example. */
  readonly description?: string;
  /** What went wrong and how to put it right. Shown when the field is invalid. */
  readonly errorMessage?: string;
  /** A note of several lines. */
  readonly multiline?: boolean;
  readonly rows?: number;
  /** `large`: 54px tall, for a phone. */
  readonly size?: "regular" | "large";
}

export function TextField({ label, description, errorMessage, multiline = false, rows = 4, size = "regular", ...rest }: TextFieldProps) {
  return (
    <AriaTextField {...rest} className={cx(styles.field)}>
      <Label className={cx(styles.label)}>{label}</Label>
      {multiline ? (
        <TextArea rows={rows} className={cx(styles.input, styles.area)} />
      ) : (
        <Input className={cx(styles.input, size === "large" && styles.inputLarge)} />
      )}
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
