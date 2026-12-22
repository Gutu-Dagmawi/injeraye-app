"use client";

import { useState } from "react";
import { useTranslator } from "@/shared/i18n";
import { Notice as NoticeBox } from "@/ui/content";
import { Button, CodeField, PasswordField, TextField, TextLink } from "@/ui/controls";
import type { Refusal, SignedIn, SignInApi } from "./api";
import { signInMessages } from "./messages";
import { emailMissingOrInvalid, looksLikeEmail } from "./rules";
import { Actions, Links, RefusalAlert, StepForm } from "./StepForm";

type StepRefusal = Exclude<Refusal, "reused" | "rules" | "differs" | "email">;

/** What the sign-in step says above its fields when another step sent the person back to it. */
export type Notice = "saved" | "set-up" | "expired" | "ended";

export interface SignInStepProps {
  readonly api: SignInApi;
  readonly email: string;
  readonly onEmail: (email: string) => void;
  /**
   * Said above the fields: a password just saved, the app just set up, a sign-in that ran out of time, or a session
   * that ended while the person was in the office.
   */
  readonly notice?: Notice;
  readonly takeFocus: boolean;
  readonly onCode: (challenge: string, password: string) => void;
  readonly onEnrol: (challenge: string, codeSentTo: string, password: string) => void;
  readonly onSignedIn: (session: SignedIn, password: string) => void;
  readonly onForgot: () => void;
}

/** The front door: email and password. */
export function SignInStep({ api, email, onEmail, notice, takeFocus, onCode, onEnrol, onSignedIn, onForgot }: SignInStepProps) {
  const t = useTranslator(signInMessages);
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [refusal, setRefusal] = useState<StepRefusal | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [emailRefused, setEmailRefused] = useState(false);
  const emailProblem = emailRefused ? "invalid" : emailMissingOrInvalid(tried, email);
  const passwordMissing = tried && password === "";

  async function submit() {
    setTried(true);
    if (!looksLikeEmail(email) || password === "") return;
    setPending(true);
    setRefusal(undefined);
    const outcome = await api.signIn(email.trim(), password);
    setPending(false);
    switch (outcome.kind) {
      case "code":
        onCode(outcome.challenge, password);
        return;
      case "enrol":
        onEnrol(outcome.challenge, outcome.codeSentTo, password);
        return;
      case "signed-in":
        onSignedIn(outcome, password);
        return;
      case "refused":
        if (outcome.refusal === "email") {
          setEmailRefused(true);
          return;
        }
        setRefusal(outcome.refusal === "wrong" || outcome.refusal === "too-many" ? outcome.refusal : "unavailable");
        // A refused password is cleared for the next try; the refusal above says why, so the field asks nothing yet.
        if (outcome.refusal === "wrong") {
          setPassword("");
          setTried(false);
        }
    }
  }

  const shown = refusal ?? (notice === "expired" ? "expired" : undefined);
  return (
    <StepForm
      title={t("sign-in.title")}
      lead={t("sign-in.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {shown !== undefined && <RefusalAlert refusal={shown} />}
      {shown === undefined && notice === "ended" && <NoticeBox role="status" items={[{ icon: "exit", text: t("sign-in.ended") }]} />}
      {shown === undefined && (notice === "saved" || notice === "set-up") && (
        <NoticeBox role="status" items={[{ icon: "check", tone: "ok", text: notice === "saved" ? t("sign-in.saved") : t("sign-in.set-up") }]} />
      )}
      <TextField
        label={t("sign-in.email")}
        type="email"
        autoComplete="username"
        value={email}
        onChange={(next) => {
          onEmail(next);
          setEmailRefused(false);
        }}
        isInvalid={emailProblem !== undefined}
        errorMessage={emailProblem === "invalid" ? t("sign-in.email.invalid") : t("sign-in.email.missing")}
      />
      <PasswordField
        label={t("sign-in.password")}
        autoComplete="current-password"
        showLabel={t("sign-in.show")}
        hideLabel={t("sign-in.hide")}
        value={password}
        onChange={setPassword}
        isInvalid={passwordMissing}
        errorMessage={t("sign-in.password.missing")}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.submit")}
        </Button>
        <Links>
          <TextLink onPress={onForgot}>{t("sign-in.forgot")}</TextLink>
        </Links>
      </Actions>
    </StepForm>
  );
}

export interface CodeStepProps {
  readonly api: SignInApi;
  readonly challenge: string;
  readonly takeFocus: boolean;
  readonly onSignedIn: (session: SignedIn) => void;
  readonly onRecovery: () => void;
  readonly onBack: () => void;
  readonly onExpired: () => void;
}

/** The second step: the six digits the authenticator app shows. */
export function CodeStep({ api, challenge, takeFocus, onSignedIn, onRecovery, onBack, onExpired }: CodeStepProps) {
  const t = useTranslator(signInMessages);
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<"missing" | "wrong" | undefined>(undefined);
  const [refusal, setRefusal] = useState<StepRefusal | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function submit() {
    if (code.length < 6) {
      setProblem("missing");
      return;
    }
    setPending(true);
    const outcome = await api.secondFactor(challenge, "TOTP", code);
    setPending(false);
    if (outcome.kind === "signed-in") {
      onSignedIn(outcome);
    } else if (outcome.refusal === "expired") {
      onExpired();
    } else if (outcome.refusal === "wrong") {
      setProblem("wrong");
      setRefusal(undefined);
    } else {
      setRefusal(outcome.refusal === "too-many" ? "too-many" : "unavailable");
    }
  }

  return (
    <StepForm
      title={t("sign-in.code.title")}
      lead={t("sign-in.code.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      <CodeField
        label={t("sign-in.code.label")}
        groups={[3, 3]}
        characters="digits"
        value={code}
        onChange={(next) => {
          setCode(next);
          setProblem(undefined);
        }}
        isInvalid={problem !== undefined}
        errorMessage={problem === "wrong" ? t("sign-in.code.wrong") : t("sign-in.code.missing")}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.code.submit")}
        </Button>
        <Links>
          <TextLink onPress={onRecovery}>{t("sign-in.code.recovery")}</TextLink>
          <TextLink onPress={onBack}>{t("sign-in.code.back")}</TextLink>
        </Links>
      </Actions>
    </StepForm>
  );
}

export interface RecoveryStepProps {
  readonly api: SignInApi;
  readonly challenge: string;
  readonly takeFocus: boolean;
  readonly onSignedIn: (session: SignedIn) => void;
  readonly onApp: () => void;
  readonly onBack: () => void;
  readonly onExpired: () => void;
}

/** The second step without the phone: one of the recovery codes kept on the first day. */
export function RecoveryStep({ api, challenge, takeFocus, onSignedIn, onApp, onBack, onExpired }: RecoveryStepProps) {
  const t = useTranslator(signInMessages);
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<"missing" | "wrong" | undefined>(undefined);
  const [refusal, setRefusal] = useState<StepRefusal | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function submit() {
    const typed = code.trim().toUpperCase();
    if (typed === "") {
      setProblem("missing");
      return;
    }
    setPending(true);
    const outcome = await api.secondFactor(challenge, "RECOVERY_CODE", typed);
    setPending(false);
    if (outcome.kind === "signed-in") {
      onSignedIn(outcome);
    } else if (outcome.refusal === "expired") {
      onExpired();
    } else if (outcome.refusal === "wrong") {
      setProblem("wrong");
      setRefusal(undefined);
    } else {
      setRefusal(outcome.refusal === "too-many" ? "too-many" : "unavailable");
    }
  }

  return (
    <StepForm
      title={t("sign-in.recovery.title")}
      lead={t("sign-in.recovery.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      <TextField
        label={t("sign-in.recovery.label")}
        autoComplete="off"
        value={code}
        onChange={(next) => {
          setCode(next);
          setProblem(undefined);
        }}
        isInvalid={problem !== undefined}
        errorMessage={problem === "wrong" ? t("sign-in.recovery.wrong") : t("sign-in.recovery.missing")}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.code.submit")}
        </Button>
        <Links>
          <TextLink onPress={onApp}>{t("sign-in.recovery.app")}</TextLink>
          <TextLink onPress={onBack}>{t("sign-in.code.back")}</TextLink>
        </Links>
      </Actions>
    </StepForm>
  );
}
