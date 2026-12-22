"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Button as AriaButton,
  Dialog,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from "react-aria-components";
import { cx } from "@/ui/classNames";
import { Monogram } from "@/ui/content";
import { Icon, type IconName } from "@/ui/icon";
import styles from "./navigation.module.css";

export interface SideNavProps {
  /** What the navigation is, read by a screen reader, such as "Office". */
  readonly label: string;
  /** The top of the rail: the wordmark. */
  readonly header: ReactNode;
  /** The foot of the rail: the person signed in. */
  readonly footer: ReactNode;
  /** The sections: `NavLink`s. */
  readonly children: ReactNode;
}

/** The office's navigation down the left: the wordmark, the sections, and the person at the foot. */
export function SideNav({ label, header, footer, children }: SideNavProps) {
  return (
    <nav aria-label={label} className={cx(styles.rail)}>
      <div className={cx(styles.railHead)}>{header}</div>
      <div className={cx(styles.links)}>{children}</div>
      <div className={cx(styles.railFoot)}>{footer}</div>
    </nav>
  );
}

export interface NavLinkProps {
  readonly href: string;
  readonly icon: IconName;
  /** The page open now: marked for the eye in violet, and for a screen reader as the current page. */
  readonly current: boolean;
  readonly children: ReactNode;
  /** Called when the link is followed, such as to close the sheet it sits in. */
  readonly onNavigate?: () => void;
}

/** One section of the navigation. */
export function NavLink({ href, icon, current, children, onNavigate }: NavLinkProps) {
  return (
    <Link
      href={href}
      {...(current ? { "aria-current": "page" as const } : {})}
      className={cx(styles.link, current && styles.current)}
      {...(onNavigate === undefined ? {} : { onClick: onNavigate })}
    >
      <Icon name={icon} />
      <span>{children}</span>
    </Link>
  );
}

/** Something a person does with their own account: switch the language, sign out. */
export interface AccountAction {
  readonly id: string;
  readonly icon: IconName;
  readonly label: string;
  /** The language the label is written in, when it is not the page's, such as "English" on an Amharic page. */
  readonly lang?: string;
  readonly onAction: () => void;
}

export interface AccountProps {
  readonly email: string;
  /** The person's roles, in words, in the reader's language. */
  readonly roles: readonly string[];
  readonly actions: readonly AccountAction[];
}

export interface AccountMenuProps extends AccountProps {
  /** Above the email in the open menu, such as "Signed in as". The menu is named by the button that opens it. */
  readonly signedInLabel: string;
}

function Who({ email, roles, all }: { readonly email: string; readonly roles: readonly string[]; readonly all: boolean }) {
  const shown = all ? roles : roles.slice(0, 1);
  return (
    <span className={cx(styles.who)}>
      <span className={cx(styles.email)}>{email}</span>
      {shown.map((role) => (
        <span key={role} className={cx(styles.role)}>
          {role}
        </span>
      ))}
    </span>
  );
}

/** The person signed in, at the foot of the rail: pressed, it opens what they can do with their account. */
export function AccountMenu({ email, roles, actions, signedInLabel }: AccountMenuProps) {
  return (
    <MenuTrigger>
      <AriaButton className={cx(styles.account)}>
        <Monogram name={email} size="small" />
        <Who email={email} roles={roles} all={false} />
        <Icon name="up" size="small" />
      </AriaButton>
      <Popover placement="top start" offset={8} className={cx(styles.popover)}>
        <div className={cx(styles.menuHead)}>
          <span className={cx(styles.caption)}>{signedInLabel}</span>
          <Who email={email} roles={roles} all />
        </div>
        <Menu
          className={cx(styles.menu)}
          onAction={(id) => {
            actions.find((action) => action.id === id)?.onAction();
          }}
        >
          {actions.map((action) => (
            <MenuItem key={action.id} id={action.id} textValue={action.label} className={cx(styles.item)}>
              <Icon name={action.icon} />
              <span {...(action.lang === undefined ? {} : { lang: action.lang })}>{action.label}</span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

/** The person signed in and their actions laid out in full, for the phone's sheet, where there is room. */
export function AccountPanel({ email, roles, actions }: AccountProps) {
  return (
    <div className={cx(styles.panel)}>
      <div className={cx(styles.panelWho)}>
        <Monogram name={email} size="small" />
        <Who email={email} roles={roles} all />
      </div>
      {actions.map((action) => (
        <AriaButton key={action.id} className={cx(styles.item)} onPress={action.onAction}>
          <Icon name={action.icon} />
          <span {...(action.lang === undefined ? {} : { lang: action.lang })}>{action.label}</span>
        </AriaButton>
      ))}
    </div>
  );
}

export interface NavSheetProps {
  /** What the navigation is, read by a screen reader. */
  readonly label: string;
  /** The words for the button that opens the sheet, read by a screen reader, such as "Menu". */
  readonly openLabel: string;
  readonly closeLabel: string;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
  /** The top of the sheet, beside the close button: the wordmark. */
  readonly header: ReactNode;
  readonly children: ReactNode;
}

/**
 * On a phone, the rail opens as a sheet over the page from a Menu button. Focus stays inside while it is open, and
 * Escape or a press on the dimmed page closes it.
 */
export function NavSheet({ label, openLabel, closeLabel, isOpen, onOpenChange, header, children }: NavSheetProps) {
  return (
    <>
      <AriaButton aria-label={openLabel} className={cx(styles.iconButton)} onPress={() => { onOpenChange(true); }}>
        <Icon name="menu" />
      </AriaButton>
      <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className={cx(styles.scrim)}>
        <Modal className={cx(styles.sheet)}>
          <Dialog aria-label={label} className={cx(styles.sheetDialog)}>
            <div className={cx(styles.sheetHead)}>
              {header}
              <AriaButton aria-label={closeLabel} className={cx(styles.iconButton)} onPress={() => { onOpenChange(false); }}>
                <Icon name="close" />
              </AriaButton>
            </div>
            {children}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </>
  );
}
