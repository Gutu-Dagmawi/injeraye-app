"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup, type ToggleButtonGroupProps } from "react-aria-components";
import { cx } from "@/ui/classNames";
import styles from "./controls.module.css";

export interface Segment {
  readonly id: string;
  readonly label: string;
  /** A count after the words, already formatted by the language engine. */
  readonly count?: ReactNode;
}

export interface SegmentedProps extends Omit<ToggleButtonGroupProps, "className" | "style" | "children" | "selectionMode" | "disallowEmptySelection"> {
  readonly segments: readonly Segment[];
}

/** One view of a list out of a few, such as the stages of the applicants. Give it an `aria-label`. */
export function Segmented({ segments, ...rest }: SegmentedProps) {
  return (
    <ToggleButtonGroup {...rest} selectionMode="single" disallowEmptySelection className={cx(styles.segmented)}>
      {segments.map((segment) => (
        <ToggleButton key={segment.id} id={segment.id} className={cx(styles.segment)}>
          {segment.label}
          {segment.count !== undefined && <span className={cx(styles.count)}>{segment.count}</span>}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
