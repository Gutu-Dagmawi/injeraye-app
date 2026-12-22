"use client";

import { useId, useState } from "react";
import { useTranslator } from "@/shared/i18n";
import { Checklist, Notice } from "@/ui/content";
import { Button, CodeField, PasswordField, TextField, TextLink } from "@/ui/controls";
import { changePassword, type Refusal, type SignedIn, type SignInApi } from "./api";
import { emailedCode } from "./codes";
import { signInMessages } from "./messages";
import { emailMissingOrInvalid, looksLikeEmail, passwordAcceptable, passwordRulesMet, PASSWORD_RULES, type PasswordRule } from "./rules";
import { Actions, Group, Links, RefusalAlert, StepForm } from "./StepForm";

export interface ForgotStepProps {
  readonly api: SignInApi;
  readonly email: string;
  readonly onEmail: (email: string) => void;
  readonly takeFocus: boolean;
  /** A code was asked for, or the person has one already. */
  readonly onCode: (sent: boolean) => void;
  readonly onBack: () => void;
}

/** "Forgot your password?": the email to send a code to. */
export function ForgotStep({ api, email, onEmail, takeFocus, onCode, onBack }: ForgotStepProps) {
  const t = useTranslator(signInMessages);
  const [tried, setTried] = useState(false);
  const [refusal, setRefusal] = useState<"too-many" | "unavailable" | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [emailRefused, setEmailRefused] = useState(false);
  const emailProblem = emailRefused ? "invalid" : emailMissingOrInvalid(tried, email);

  async function submit() {
    setTried(true);
    if (!looksLikeEmail(email)) return;
    setPending(true);
    setRefusal(undefined);
    const outcome = await api.requestPasswordCode(email.trim());
    setPending(false);
    if (outcome.kind === "sent") onCode(true);
    else if (outcome.refusal === "email") setEmailRefused(true);
    else setRefusal(outcome.refusal === "too-many" ? "too-many" : "unavailable");
  }

  return (
    <StepForm
      title={t("sign-in.forgot.title")}
      lead={t("sign-in.forgot.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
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
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.forgot.submit")}
        </Button>
        <Links>
          <TextLink
            onPress={() => {
              onCode(false);
            }}
          >
            {t("sign-in.forgot.have")}
          </TextLink>
          <TextLink onPress={onBack}>{t("sign-in.back")}</TextLink>
        </Links>
      </Actions>
    </StepForm>
  );
}

/** The words of each password rule. */
const RULE_WORDS = {
  length: "sign-in.rules.length",
  capital: "sign-in.rules.capital",
  small: "sign-in.rules.small",
  number: "sign-in.rules.number",
  sign: "sign-in.rules.sign",
} as const satisfies Record<PasswordRule, string>;

type PasswordProblem = "unmet" | "reused";
type AgainProblem = "missing" | "differs";

/** What the two password fields found wrong before anything was sent, if anything. */
function checkPasswords(password: string, again: string): { readonly password?: PasswordProblem; readonly again?: AgainProblem } {
  return {
    ...(passwordAcceptable(password) ? {} : { password: "unmet" as const }),
    ...(again === "" ? { again: "missing" as const } : again === password ? {} : { again: "differs" as const }),
  };
}

interface NewPasswordProps {
  readonly password: string;
  readonly onPassword: (password: string) => void;
  readonly again: string;
  readonly onAgain: (again: string) => void;
  readonly passwordProblem: PasswordProblem | undefined;
  readonly againProblem: AgainProblem | undefined;
}

/** A new password with its rules ticked off as it is typed, and the same password again. */
function NewPassword({ password, onPassword, again, onAgain, passwordProblem, againProblem }: NewPasswordProps) {
  const t = useTranslator(signInMessages);
  const rulesId = useId();
  const met = passwordRulesMet(password);
  return (
    <>
      <Group>
        <PasswordField
          label={t("sign-in.choose.new")}
          autoComplete="new-password"
          showLabel={t("sign-in.show")}
          hideLabel={t("sign-in.hide")}
          value={password}
          onChange={onPassword}
          aria-describedby={rulesId}
          isInvalid={passwordProblem !== undefined}
          errorMessage={passwordProblem === "reused" ? t("sign-in.choose.reused") : t("sign-in.choose.rules.unmet")}
        />
        <Checklist
          id={rulesId}
          title={t("sign-in.rules.title")}
          doneLabel={t("sign-in.rules.done")}
          todoLabel={t("sign-in.rules.todo")}
          items={PASSWORD_RULES.map((rule) => ({ text: t(RULE_WORDS[rule]), done: met[rule] }))}
        />
      </Group>
      <PasswordField
        label={t("sign-in.choose.again")}
        autoComplete="new-password"
        showLabel={t("sign-in.show")}
        hideLabel={t("sign-in.hide")}
        value={again}
        onChange={onAgain}
        isInvalid={againProblem !== undefined}
        errorMessage={againProblem === "differs" ? t("sign-in.choose.again.differs") : t("sign-in.choose.again.missing")}
      />
    </>
  );
}

/** The refusals a password step says above its fields; the rest belong to a field. */
function stepRefusal(refusal: Refusal): "too-many" | "unavailable" {
  return refusal === "too-many" ? "too-many" : "unavailable";
}

export interface ChooseStepProps {
  readonly api: SignInApi;
  readonly email: string;
  /** Whether a code was just asked for, rather than brought from an email already in hand. */
  readonly sent: boolean;
  readonly takeFocus: boolean;
  readonly onSaved: () => void;
  readonly onBack: () => void;
}

/** The emailed code and a new password. The first administrator starts here, from the seed's email. */
export function ChooseStep({ api, email, sent, takeFocus, onSaved, onBack }: ChooseStepProps) {
  const t = useTranslator(signInMessages);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [codeProblem, setCodeProblem] = useState<"missing" | "wrong" | undefined>(undefined);
  const [passwordProblem, setPasswordProblem] = useState<PasswordProblem | undefined>(undefined);
  const [againProblem, setAgainProblem] = useState<AgainProblem | undefined>(undefined);
  const [refusal, setRefusal] = useState<"too-many" | "unavailable" | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function submit() {
    const found = checkPasswords(password, again);
    setCodeProblem(code.length < 8 ? "missing" : undefined);
    setPasswordProblem(found.password);
    setAgainProblem(found.again);
    if (code.length < 8 || found.password !== undefined || found.again !== undefined) return;
    setPending(true);
    const outcome = await api.choosePassword(emailedCode(code), password, again);
    setPending(false);
    if (outcome.kind === "saved") {
      onSaved();
      return;
    }
    setRefusal(undefined);
    switch (outcome.refusal) {
      case "wrong":
      case "expired":
        setCodeProblem("wrong");
        return;
      case "reused":
        setPasswordProblem("reused");
        return;
      case "rules":
        setPasswordProblem("unmet");
        return;
      case "differs":
        setAgainProblem("differs");
        return;
      default:
        setRefusal(stepRefusal(outcome.refusal));
    }
  }

  return (
    <StepForm
      title={t("sign-in.choose.title")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      {sent && email.trim() !== "" && <Notice role="status" items={[{ icon: "mail", text: t("sign-in.choose.sent", { email: email.trim() }) }]} />}
      <CodeField
        label={t("sign-in.choose.code")}
        groups={[4, 4]}
        characters="letters"
        value={code}
        onChange={(next) => {
          setCode(next);
          setCodeProblem(undefined);
        }}
        isInvalid={codeProblem !== undefined}
        errorMessage={codeProblem === "wrong" ? t("sign-in.choose.code.wrong") : t("sign-in.choose.code.missing")}
      />
      <NewPassword
        password={password}
        onPassword={(next) => {
          setPassword(next);
          setPasswordProblem(undefined);
        }}
        again={again}
        onAgain={(next) => {
          setAgain(next);
          setAgainProblem(undefined);
        }}
        passwordProblem={passwordProblem}
        againProblem={againProblem}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.choose.submit")}
        </Button>
        <Links>
          <TextLink onPress={onBack}>{t("sign-in.back")}</TextLink>
        </Links>
      </Actions>
    </StepForm>
  );
}

export interface ChangeStepProps {
  readonly session: SignedIn;
  /** The password the person signed in with, which IAM asks to be replaced. */
  readonly currentPassword: string;
  readonly takeFocus: boolean;
  readonly onSaved: () => void;
  /** The session ran out before the password was saved: sign in again. */
  readonly onExpired: () => void;
}

/** IAM asked a person signed in with a password someone gave them to choose their own before anything else. */
export function ChangeStep({ session, currentPassword, takeFocus, onSaved, onExpired }: ChangeStepProps) {
  const t = useTranslator(signInMessages);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [passwordProblem, setPasswordProblem] = useState<PasswordProblem | undefined>(undefined);
  const [againProblem, setAgainProblem] = useState<AgainProblem | undefined>(undefined);
  const [refusal, setRefusal] = useState<"too-many" | "unavailable" | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function submit() {
    const found = checkPasswords(password, again);
    setPasswordProblem(found.password);
    setAgainProblem(found.again);
    if (found.password !== undefined || found.again !== undefined) return;
    setPending(true);
    const outcome = await changePassword(session.accessToken, currentPassword, password);
    setPending(false);
    if (outcome.kind === "saved") {
      onSaved();
      return;
    }
    setRefusal(undefined);
    if (outcome.refusal === "expired") onExpired();
    else if (outcome.refusal === "reused") setPasswordProblem("reused");
    else if (outcome.refusal === "rules") setPasswordProblem("unmet");
    else if (outcome.refusal === "differs") setAgainProblem("differs");
    else setRefusal(stepRefusal(outcome.refusal));
  }

  return (
    <StepForm
      title={t("sign-in.choose.title")}
      lead={t("sign-in.change.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      <NewPassword
        password={password}
        onPassword={(next) => {
          setPassword(next);
          setPasswordProblem(undefined);
        }}
        again={again}
        onAgain={(next) => {
          setAgain(next);
          setAgainProblem(undefined);
        }}
        passwordProblem={passwordProblem}
        againProblem={againProblem}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.choose.submit")}
        </Button>
      </Actions>
    </StepForm>
  );
}
