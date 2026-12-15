"use client";

import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-aria-components";
import { Icon, type IconName } from "@/ui/icon";
import { cx } from "@/ui/classNames";
import styles from "./controls.module.css";

export interface TextLinkProps extends Omit<LinkProps, "className" | "style" | "children"> {
  readonly children: ReactNode;
  /** An icon before the words, such as `chevron-left` for the way back. */
  readonly icon?: IconName;
}

/** A link in violet, for going somewhere. An action that changes something is a Button. */
export function TextLink({ icon, children, ...rest }: TextLinkProps) {
  return (
    <Link {...rest} className={cx(styles.link)}>
      {icon !== undefined && <Icon name={icon} size="small" />}
      {children}
    </Link>
  );
}
