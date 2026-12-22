"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { session } from "@/domain/session";
import { signInApi, type SignedIn } from "./api";
import { ChangeStep, ChooseStep, ForgotStep } from "./PasswordSteps";
import { InboxStep, RecoveryCodesStep, ScanStep } from "./SetupSteps";
import { CodeStep, RecoveryStep, SignInStep, type Notice } from "./SignInSteps";

/**
 * Where a person is in signing in. The password a person signed in with stays in memory only until IAM has said
 * whether it must be replaced; the session itself is the cookie IAM sets, which no script can read.
 */
type Step =
  | { readonly name: "sign-in"; readonly notice?: Notice }
  | { readonly name: "code"; readonly challenge: string; readonly password: string }
  | { readonly name: "recovery"; readonly challenge: string; readonly password: string }
  | { readonly name: "forgot" }
  | { readonly name: "choose"; readonly sent: boolean }
  | { readonly name: "inbox"; readonly challenge: string; readonly codeSentTo: string; readonly password: string }
  | {
      readonly name: "scan";
      readonly challenge: string;
      readonly secret: string;
      readonly otpauthUri: string;
      readonly password: string;
    }
  | {
      readonly name: "codes";
      readonly recoveryCodes: readonly string[];
      /** Missing when the app was set up but finishing the sign-in failed. */
      readonly session: SignedIn | undefined;
      readonly password: string;
    }
  | { readonly name: "change"; readonly session: SignedIn; readonly password: string };

export interface StaffSignInProps {
  /** Where a person goes once signed in: the page they asked for, or the office's first page. */
  readonly home: string;
  /** Why the person is here: their session ended while they were in the office. */
  readonly reason?: "ended";
}

/**
 * Staff sign-in, from the email and password to the office: the code from the authenticator app (or a recovery
 * code), a forgotten password, and the first day's set-up of the app and its recovery codes.
 */
export function StaffSignIn({ home, reason }: StaffSignInProps) {
  const router = useRouter();
  const [api] = useState(signInApi);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>(reason === undefined ? { name: "sign-in" } : { name: "sign-in", notice: reason });
  const [moves, setMoves] = useState(0);

  const go = (next: Step) => {
    setStep(next);
    setMoves(moves + 1);
  };
  const enter = (signedIn: SignedIn, password: string) => {
    // The office takes the token from here, so it need not renew the session the moment it opens.
    if (signedIn.accessToken !== undefined) session.remember(signedIn.accessToken);
    if (signedIn.mustChangePassword) go({ name: "change", session: signedIn, password });
    else router.replace(home);
  };
  const expired = () => {
    go({ name: "sign-in", notice: "expired" });
  };
  const toSignIn = () => {
    go({ name: "sign-in" });
  };
  const takeFocus = moves > 0;

  switch (step.name) {
    case "sign-in":
      return (
        <SignInStep
          key={moves}
          api={api}
          email={email}
          onEmail={setEmail}
          {...(step.notice === undefined ? {} : { notice: step.notice })}
          takeFocus={takeFocus}
          onCode={(challenge, password) => {
            go({ name: "code", challenge, password });
          }}
          onEnrol={(challenge, codeSentTo, password) => {
            go({ name: "inbox", challenge, codeSentTo, password });
          }}
          onSignedIn={enter}
          onForgot={() => {
            go({ name: "forgot" });
          }}
        />
      );
    case "code":
      return (
        <CodeStep
          key={moves}
          api={api}
          challenge={step.challenge}
          takeFocus={takeFocus}
          onSignedIn={(session) => {
            enter(session, step.password);
          }}
          onRecovery={() => {
            go({ name: "recovery", challenge: step.challenge, password: step.password });
          }}
          onBack={toSignIn}
          onExpired={expired}
        />
      );
    case "recovery":
      return (
        <RecoveryStep
          key={moves}
          api={api}
          challenge={step.challenge}
          takeFocus={takeFocus}
          onSignedIn={(session) => {
            enter(session, step.password);
          }}
          onApp={() => {
            go({ name: "code", challenge: step.challenge, password: step.password });
          }}
          onBack={toSignIn}
          onExpired={expired}
        />
      );
    case "forgot":
      return (
        <ForgotStep
          key={moves}
          api={api}
          email={email}
          onEmail={setEmail}
          takeFocus={takeFocus}
          onCode={(sent) => {
            go({ name: "choose", sent });
          }}
          onBack={toSignIn}
        />
      );
    case "choose":
      return (
        <ChooseStep
          key={moves}
          api={api}
          email={email}
          sent={step.sent}
          takeFocus={takeFocus}
          onSaved={() => {
            go({ name: "sign-in", notice: "saved" });
          }}
          onBack={toSignIn}
        />
      );
    case "inbox":
      return (
        <InboxStep
          key={moves}
          api={api}
          challenge={step.challenge}
          codeSentTo={step.codeSentTo}
          takeFocus={takeFocus}
          onKey={(secret, otpauthUri) => {
            go({ name: "scan", challenge: step.challenge, secret, otpauthUri, password: step.password });
          }}
          onExpired={expired}
        />
      );
    case "scan":
      return (
        <ScanStep
          key={moves}
          api={api}
          challenge={step.challenge}
          secret={step.secret}
          otpauthUri={step.otpauthUri}
          takeFocus={takeFocus}
          onEnrolled={(recoveryCodes, session) => {
            go({ name: "codes", recoveryCodes, session, password: step.password });
          }}
          onExpired={expired}
        />
      );
    case "codes":
      return (
        <RecoveryCodesStep
          key={moves}
          recoveryCodes={step.recoveryCodes}
          takeFocus={takeFocus}
          onDone={() => {
            if (step.session === undefined) go({ name: "sign-in", notice: "set-up" });
            else enter(step.session, step.password);
          }}
        />
      );
    case "change":
      return (
        <ChangeStep
          key={moves}
          session={step.session}
          currentPassword={step.password}
          takeFocus={takeFocus}
          onSaved={() => {
            router.replace(home);
          }}
          onExpired={expired}
        />
      );
  }
}
