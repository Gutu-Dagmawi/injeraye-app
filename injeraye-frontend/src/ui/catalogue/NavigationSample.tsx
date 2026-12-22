"use client";

import { EmptyState } from "@/ui/content";
import { AccountMenu, NavLink, SideNav, type AccountAction } from "@/ui/navigation";
import { Wordmark } from "@/ui/content";
import { cx } from "@/ui/classNames";
import styles from "./catalogue.module.css";

export interface NavigationSampleWords {
  readonly nav: string;
  readonly product: string;
  readonly place: string;
  readonly home: string;
  readonly requests: string;
  readonly role: string;
  readonly signedIn: string;
  readonly language: string;
  readonly signOut: string;
  readonly emptyTitle: string;
  readonly emptyBody: string;
}

/** The office's rail, drawn with sample words: its actions do nothing here. */
export function NavigationSample({ words, email }: { readonly words: NavigationSampleWords; readonly email: string }) {
  const nothing = () => undefined;
  const actions: readonly AccountAction[] = [
    { id: "language", icon: "globe", label: words.language, onAction: nothing },
    { id: "sign-out", icon: "exit", label: words.signOut, onAction: nothing },
  ];
  return (
    <div className={cx(styles.navigationSample)}>
      <SideNav
        label={words.nav}
        header={<Wordmark product={words.product} place={words.place} />}
        footer={<AccountMenu email={email} roles={[words.role]} actions={actions} signedInLabel={words.signedIn} />}
      >
        <NavLink href="#home" icon="home" current>
          {words.home}
        </NavLink>
        <NavLink href="#requests" icon="sort" current={false}>
          {words.requests}
        </NavLink>
      </SideNav>
      <EmptyState icon="home" title={words.emptyTitle}>
        {words.emptyBody}
      </EmptyState>
    </div>
  );
}
