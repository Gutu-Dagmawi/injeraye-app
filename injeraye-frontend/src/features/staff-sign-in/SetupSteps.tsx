"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslator } from "@/shared/i18n";
import { cx } from "@/ui/classNames";
import { Notice, QrCode } from "@/ui/content";
import { Button, CodeField } from "@/ui/controls";
import type { SignedIn, SignInApi } from "./api";
import { emailedCode, keyGroups } from "./codes";
import { signInMessages } from "./messages";
import { Actions, RefusalAlert, StepForm } from "./StepForm";
import styles from "./staffSignIn.module.css";

/** How long a copy button says "Copied" before it reads as itself again. */
const COPIED_FOR_MS = 4000;

/** A copy button's state: it says "Copied" for a moment after it copied. */
function useCopy(): readonly [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => {
      setCopied(false);
    }, COPIED_FOR_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);
  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
      },
      () => {
        setCopied(false);
      },
    );
  };
  return [copied, copy];
}

export interface InboxStepProps {
  readonly api: SignInApi;
  readonly challenge: string;
  /** The address IAM sent the code to, partly hidden by IAM. */
  readonly codeSentTo: string;
  readonly takeFocus: boolean;
  readonly onKey: (secret: string, otpauthUri: string) => void;
  readonly onExpired: () => void;
}

/** The first sign-in, step 1: the code IAM emailed shows the address is the person's own. */
export function InboxStep({ api, challenge, codeSentTo, takeFocus, onKey, onExpired }: InboxStepProps) {
  const t = useTranslator(signInMessages);
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<"missing" | "wrong" | undefined>(undefined);
  const [refusal, setRefusal] = useState<"too-many" | "unavailable" | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function submit() {
    if (code.length < 8) {
      setProblem("missing");
      return;
    }
    setPending(true);
    const outcome = await api.startEnrolment(challenge, emailedCode(code));
    setPending(false);
    if (outcome.kind === "key") onKey(outcome.secret, outcome.otpauthUri);
    else if (outcome.refusal === "expired") onExpired();
    else if (outcome.refusal === "wrong") setProblem("wrong");
    else setRefusal(outcome.refusal === "too-many" ? "too-many" : "unavailable");
  }

  return (
    <StepForm
      setupStep={1}
      title={t("sign-in.setup1.title")}
      lead={t("sign-in.setup1.lead")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      <Notice items={[{ icon: "mail", text: t("sign-in.setup1.sent", { address: codeSentTo }) }]} />
      <CodeField
        label={t("sign-in.choose.code")}
        groups={[4, 4]}
        characters="letters"
        value={code}
        onChange={(next) => {
          setCode(next);
          setProblem(undefined);
        }}
        isInvalid={problem !== undefined}
        errorMessage={problem === "wrong" ? t("sign-in.setup1.wrong") : t("sign-in.choose.code.missing")}
      />
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.code.submit")}
        </Button>
      </Actions>
    </StepForm>
  );
}

/** A numbered instruction: the number hangs on the card's edge, and what the step holds spans the card below it. */
function StepHead({ number, children }: { readonly number: 1 | 2 | 3; readonly children: ReactNode }) {
  return (
    <span className={cx(styles.stepHead)}>
      <span aria-hidden="true" className={cx(styles.stepNumber)}>
        {number}
      </span>
      <span className={cx(styles.stepWords)}>{children}</span>
    </span>
  );
}

export interface ScanStepProps {
  readonly api: SignInApi;
  readonly challenge: string;
  readonly secret: string;
  readonly otpauthUri: string;
  readonly takeFocus: boolean;
  /** The app is set up. Without a session, finishing the sign-in failed: the codes are still shown, then sign in again. */
  readonly onEnrolled: (recoveryCodes: readonly string[], session: SignedIn | undefined) => void;
  readonly onExpired: () => void;
}

/** The first sign-in, step 2: the app scans the square (or takes the key typed), then shows its first code. */
export function ScanStep({ api, challenge, secret, otpauthUri, takeFocus, onEnrolled, onExpired }: ScanStepProps) {
  const t = useTranslator(signInMessages);
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<"missing" | "wrong" | undefined>(undefined);
  const [refusal, setRefusal] = useState<"too-many" | "unavailable" | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [copied, copy] = useCopy();

  async function submit() {
    if (code.length < 6) {
      setProblem("missing");
      return;
    }
    setPending(true);
    const outcome = await api.confirmEnrolment(challenge, code);
    setPending(false);
    if (outcome.kind === "enrolled") onEnrolled(outcome.recoveryCodes, outcome.session);
    else if (outcome.refusal === "expired") onExpired();
    else if (outcome.refusal === "wrong") setProblem("wrong");
    else setRefusal(outcome.refusal === "too-many" ? "too-many" : "unavailable");
  }

  return (
    <StepForm
      setupStep={2}
      title={t("sign-in.setup2.title")}
      takeFocus={takeFocus}
      onSubmit={submit}
    >
      {refusal !== undefined && <RefusalAlert refusal={refusal} />}
      <ol className={cx(styles.instructions)}>
        <li>
          <StepHead number={1}>{t("sign-in.setup2.open")}</StepHead>
        </li>
        <li className={cx(styles.instruction)}>
          <StepHead number={2}>{t("sign-in.setup2.scan")}</StepHead>
          <div className={cx(styles.scan)}>
            <QrCode value={otpauthUri} label={t("sign-in.setup2.qr")} />
            <div className={cx(styles.key)}>
              <span>{t("sign-in.setup2.cantscan")}</span>
              <code translate="no" className={cx(styles.keyGroups)}>
                {keyGroups(secret).map((group, index) => (
                  <span key={index}>{group}</span>
                ))}
              </code>
              <Button
                icon={copied ? "check" : "copy"}
                onPress={() => {
                  copy(secret);
                }}
              >
                <span aria-live="polite">{copied ? t("sign-in.setup2.copied") : t("sign-in.setup2.copy")}</span>
              </Button>
            </div>
          </div>
        </li>
        <li>
          <CodeField
            label={<StepHead number={3}>{t("sign-in.setup2.enter")}</StepHead>}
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
        </li>
      </ol>
      <Actions>
        <Button variant="primary" type="submit" wide isPending={pending}>
          {t("sign-in.setup2.submit")}
        </Button>
      </Actions>
    </StepForm>
  );
}

export interface RecoveryCodesStepProps {
  readonly recoveryCodes: readonly string[];
  readonly takeFocus: boolean;
  readonly onDone: () => void;
}

/** The first sign-in, step 3: the recovery codes, shown once, to copy or print and keep away from the phone. */
export function RecoveryCodesStep({ recoveryCodes, takeFocus, onDone }: RecoveryCodesStepProps) {
  const t = useTranslator(signInMessages);
  const [copied, copy] = useCopy();
  return (
    <StepForm setupStep={3} title={t("sign-in.setup3.title")} lead={t("sign-in.setup3.lead")} takeFocus={takeFocus} onSubmit={onDone}>
      <div className={cx(styles.codes)}>
        <ul aria-label={t("sign-in.setup3.codes")} translate="no" className={cx(styles.codeList)}>
          {recoveryCodes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className={cx(styles.codeActions)}>
          <Button
            icon={copied ? "check" : "copy"}
            onPress={() => {
              copy(recoveryCodes.join("\n"));
            }}
          >
            <span aria-live="polite">{copied ? t("sign-in.setup2.copied") : t("sign-in.setup3.copy")}</span>
          </Button>
          <Button
            icon="print"
            onPress={() => {
              window.print();
            }}
          >
            {t("sign-in.setup3.print")}
          </Button>
        </div>
      </div>
      <Actions>
        <Button variant="primary" type="submit" wide>
          {t("sign-in.setup3.done")}
        </Button>
      </Actions>
    </StepForm>
  );
}
