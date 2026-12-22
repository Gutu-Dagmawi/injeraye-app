"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { session, type StaffMember, type WhoIsSignedIn } from "@/domain/session";
import { otherLanguage, rememberLanguage, useTranslator, type Language } from "@/shared/i18n";
import { OFFICE_SIGN_IN, signInAddress } from "@/shared/session";
import { cx } from "@/ui/classNames";
import { Alert, Wordmark } from "@/ui/content";
import { Button } from "@/ui/controls";
import { AccountMenu, AccountPanel, NavLink, NavSheet, SideNav, type AccountAction } from "@/ui/navigation";
import { officeMessages } from "./messages";
import { OFFICE_SECTIONS, roleWords } from "./sections";
import styles from "./officeShell.module.css";

export interface OfficeShellProps {
  readonly language: Language;
  readonly children: ReactNode;
}

/**
 * The frame every office page sits in, as the owner chose it (direction A, the rail): the sections down the left,
 * and the person signed in at its foot. On a phone the rail opens as a sheet from a Menu button.
 *
 * Nothing of the office shows until the session is proven: the proxy has already sent away a browser with no session
 * cookie, and here the session is renewed and IAM asked who is signed in. A session that has ended returns to sign-in,
 * which brings the person back to this page.
 */
export function OfficeShell({ language, children }: OfficeShellProps) {
  const t = useTranslator(officeMessages);
  const router = useRouter();
  const pathname = usePathname();
  const [who, setWho] = useState<WhoIsSignedIn | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  // Once, when the office opens (and again on Try again): moving between its pages keeps the frame and what is on the
  // page. A session that ends later is met by the next request the page makes.
  useEffect(() => {
    let live = true;
    void session.whoIsSignedIn().then((answer) => {
      if (!live) return;
      const here = `${window.location.pathname}${window.location.search}`;
      if (answer.kind === "signed-out") router.replace(signInAddress(here, "ended"));
      else setWho(answer);
    });
    return () => {
      live = false;
    };
  }, [attempt, router]);

  if (who?.kind !== "signed-in") {
    return (
      <div className={cx(styles.waiting)}>
        <Wordmark product={t("office.product")} place={t("office.place")} />
        {who?.kind === "unavailable" ? (
          <div className={cx(styles.problem)}>
            <Alert title={t("office.unavailable.title")}>{t("office.unavailable.body")}</Alert>
            <Button
              onPress={() => {
                setWho(undefined);
                setAttempt(attempt + 1);
              }}
            >
              {t("office.retry")}
            </Button>
          </div>
        ) : (
          <span role="status" className={cx(styles.unseen)}>
            {t("office.checking")}
          </span>
        )}
      </div>
    );
  }

  const other = otherLanguage(language);
  const actions: readonly AccountAction[] = [
    {
      id: "language",
      icon: "globe",
      label: officeMessages.translator(other)("office.language.name"),
      lang: other,
      onAction: () => {
        rememberLanguage(other);
        router.refresh();
      },
    },
    {
      id: "sign-out",
      icon: "exit",
      label: t("office.sign-out"),
      onAction: () => {
        setSignOutFailed(false);
        void session.signOut().then((ended) => {
          if (ended) router.replace(OFFICE_SIGN_IN);
          else setSignOutFailed(true);
        });
      },
    },
  ];
  const member: StaffMember = who.member;
  const roles = roleWords(member.roles).map((id) => t(id));
  const wordmark = <Wordmark product={t("office.product")} place={t("office.place")} />;
  const links = (onNavigate?: () => void) =>
    OFFICE_SECTIONS.map((section) => (
      <NavLink
        key={section.href}
        href={section.href}
        icon={section.icon}
        current={pathname === section.href}
        {...(onNavigate === undefined ? {} : { onNavigate })}
      >
        {t(section.words)}
      </NavLink>
    ));

  return (
    <div className={cx(styles.shell)}>
      <a href="#office-page" className={cx(styles.skip)}>
        {t("office.skip")}
      </a>
      <div className={cx(styles.rail)}>
        <SideNav
          label={t("office.nav")}
          header={wordmark}
          footer={
            <AccountMenu
              email={member.email}
              roles={roles}
              actions={actions}
              signedInLabel={t("office.signed-in-as")}
            />
          }
        >
          {links()}
        </SideNav>
      </div>
      <header className={cx(styles.phoneBar)}>
        <NavSheet
          label={t("office.nav")}
          openLabel={t("office.menu")}
          closeLabel={t("office.close")}
          isOpen={sheetOpen}
          onOpenChange={setSheetOpen}
          header={wordmark}
        >
          <div className={cx(styles.sheetLinks)}>
            {links(() => {
              setSheetOpen(false);
            })}
          </div>
          <AccountPanel email={member.email} roles={roles} actions={actions} />
        </NavSheet>
        {wordmark}
      </header>
      <main id="office-page" tabIndex={-1} className={cx(styles.page)}>
        {signOutFailed && (
          <div className={cx(styles.signOutFailed)}>
            <Alert title={t("office.sign-out.failed.title")}>{t("office.sign-out.failed.body")}</Alert>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
