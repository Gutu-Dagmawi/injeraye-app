"use client";

import { FieldError, Label, RadioButton, RadioField, RadioGroup, Text, type RadioGroupProps } from "react-aria-components";
import { cx } from "@/ui/classNames";
import { Icon } from "@/ui/icon";
import styles from "./controls.module.css";

export interface Choice {
  readonly id: string;
  readonly label: string;
}

export interface ChoiceGroupProps extends Omit<RadioGroupProps, "className" | "style" | "children"> {
  /** The question, always shown above the choices. */
  readonly label: string;
  readonly choices: readonly Choice[];
  readonly description?: string;
  /** What went wrong and how to put it right. Shown when the group is invalid. */
  readonly errorMessage?: string;
  /** Two columns for short answers, such as the years of experience on a phone. */
  readonly columns?: 1 | 2;
  /** `large`: 54px tall choices, for a phone. */
  readonly size?: "regular" | "large";
}

/** One answer from a few, each a large card that is easy to hit with a thumb. */
export function ChoiceGroup({ label, choices, description, errorMessage, columns = 1, size = "regular", ...rest }: ChoiceGroupProps) {
  return (
    <RadioGroup {...rest} className={cx(styles.choiceGroup)}>
      <Label className={cx(styles.label)}>{label}</Label>
      <div className={cx(styles.choices, columns === 2 && styles.twoColumns)}>
        {choices.map((choice) => (
          <RadioField key={choice.id} value={choice.id} className={cx(styles.choiceField)}>
            <RadioButton className={cx(styles.choice, size === "large" && styles.choiceLarge)}>
              <span aria-hidden="true" className={cx(styles.ring)} />
              {choice.label}
            </RadioButton>
          </RadioField>
        ))}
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
    </RadioGroup>
  );
}
