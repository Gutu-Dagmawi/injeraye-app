"use client";

import type { ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cx } from "@/ui/classNames";
import { Icon, type IconName } from "@/ui/icon";
import styles from "./controls.module.css";

export interface ButtonProps extends Omit<AriaButtonProps, "className" | "style" | "children"> {
  readonly children: ReactNode;
  /**
   * - `primary`: the one main action of a screen, in ink. A screen has at most one.
   * - `secondary`: an action beside it, outlined.
   * - `quiet`: a small action in a toolbar, such as a sort.
   */
  readonly variant?: "primary" | "secondary" | "quiet";
  /** `large`: the phone's main button, 54px tall. */
  readonly size?: "regular" | "large";
  /** An icon before the words. */
  readonly icon?: IconName;
  /** Fills the width it is given, as the main button at the foot of a phone screen does. */
  readonly wide?: boolean;
}

export function Button({ variant = "secondary", size = "regular", icon, wide = false, children, ...rest }: ButtonProps) {
  return (
    <AriaButton {...rest} className={cx(styles.button, styles[variant], size === "large" && styles.large, wide && styles.wide)}>
      {icon !== undefined && <Icon name={icon} />}
      {children}
    </AriaButton>
  );
}
