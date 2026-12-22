import { authClient, type AuthClient, type ClientOptions } from "@/clients/api";

/**
 * IAM's sign-in routes, and what each answer means for the screen. IAM refuses with a problem document whose `type`
 * is `urn:trivium:iam:<reason>`; the screen needs only a handful of those reasons, so the rest are one: "not working
 * just now". A wrong password and a locked account get the same answer, so the screen cannot tell an attacker which.
 */

/** Why a step was refused, in the words the screen will use. */
export type Refusal =
  /** A wrong email or password, or a wrong code. */
  | "wrong"
  /** Too many tries: wait, then try again. */
  | "too-many"
  /** The sign-in took too long: its challenge ran out. Start again. */
  | "expired"
  /** A password used before. */
  | "reused"
  /** A password that does not meet IAM's rule. */
  | "rules"
  /** The two passwords differ. */
  | "differs"
  /** The email is not an email address. */
  | "email"
  /** Anything else: the network, the server, a reason the screen has no words for. */
  | "unavailable";

export interface Refused {
  readonly kind: "refused";
  readonly refusal: Refusal;
}

export interface SignedIn {
  readonly kind: "signed-in";
  /** Kept in memory only, for the few routes a step calls before the office takes over. */
  readonly accessToken: string | undefined;
  /** IAM asks the person to choose their own password before anything else. */
  readonly mustChangePassword: boolean;
}

/** The app is set up: its recovery codes, and the session, unless finishing the sign-in failed. */
export interface Enrolled {
  readonly kind: "enrolled";
  readonly recoveryCodes: readonly string[];
  readonly session: SignedIn | undefined;
}

export type SignInOutcome =
  | SignedIn
  | Refused
  /** The account has the authenticator app: ask for its code. */
  | { readonly kind: "code"; readonly challenge: string }
  /** The first sign-in: the app is not set up yet, and IAM has emailed a code to begin. */
  | { readonly kind: "enrol"; readonly challenge: string; readonly codeSentTo: string };

const IAM = "urn:trivium:iam:";

function field(body: unknown, name: string): unknown {
  return typeof body === "object" && body !== null ? (body as Readonly<Record<string, unknown>>)[name] : undefined;
}

function text(body: unknown, name: string): string | undefined {
  const value = field(body, name);
  return typeof value === "string" ? value : undefined;
}

/** The reason in an IAM problem document, without its `urn:trivium:iam:` prefix. */
export function iamReason(body: unknown): string | undefined {
  const type = text(body, "type");
  return type?.startsWith(IAM) === true ? type.slice(IAM.length) : undefined;
}

const REFUSALS: Readonly<Record<string, Refusal>> = {
  "bad-credentials": "wrong",
  "invalid-code": "wrong",
  "invalid-ott": "wrong",
  "invalid-challenge": "expired",
  "password-reused": "reused",
  "passwords-do-not-match": "differs",
  "rate-limit-exceeded": "too-many",
  "second-factor-paused": "too-many",
};

/** Which field each of IAM's request fields is on the screen, for a refused request's `violations`. */
const FIELDS: Readonly<Record<string, Refusal>> = {
  email: "email",
  ott: "wrong",
  inboxCode: "wrong",
  code: "wrong",
  newPassword: "rules",
  confirmPassword: "differs",
};

/** A request IAM found malformed: its `violations` name the fields, so the screen can point at the right one. */
function invalidField(body: unknown): Refusal {
  const violations = field(body, "violations");
  const fields = Array.isArray(violations) ? violations.map((violation) => text(violation, "field")) : [];
  for (const name of ["ott", "inboxCode", "code", "email", "newPassword", "confirmPassword"]) {
    const refusal = FIELDS[name];
    if (fields.includes(name) && refusal !== undefined) return refusal;
  }
  return "unavailable";
}

/** What a refused answer means for the screen. */
export function refusalOf(status: number, body: unknown): Refusal {
  if (status === 429) return "too-many";
  const reason = iamReason(body);
  if (reason === "validation-failed") return invalidField(body);
  return (reason === undefined ? undefined : REFUSALS[reason]) ?? "unavailable";
}

interface Answer {
  readonly data?: unknown;
  readonly error?: unknown;
  readonly response: Response;
}

/** Calls IAM, and turns a network failure into an answer the screen can say. */
async function ask(call: () => Promise<Answer>): Promise<Answer | undefined> {
  try {
    return await call();
  } catch {
    return undefined;
  }
}

function refused(answer: Answer | undefined): Refused {
  return { kind: "refused", refusal: answer === undefined ? "unavailable" : refusalOf(answer.response.status, answer.error) };
}

function signedIn(data: unknown): SignedIn {
  return { kind: "signed-in", accessToken: text(data, "accessToken"), mustChangePassword: field(data, "mustChangePassword") === true };
}

/** The sign-in routes, bound to one client: the browser's own, or a test's. */
export function signInApi(client: AuthClient = authClient()) {
  return {
    /** Email and password. Staff always need a second step, so success usually means "now the code". */
    async signIn(email: string, password: string): Promise<SignInOutcome> {
      const answer = await ask(() => client.POST("/auth/login", { body: { email, password } }));
      if (answer?.response.ok === true) return signedIn(answer.data);
      const reason = answer === undefined ? undefined : iamReason(answer.error);
      const challenge = answer === undefined ? undefined : text(answer.error, "challenge");
      if (reason === "second-factor-required" && challenge !== undefined) return { kind: "code", challenge };
      if (reason === "second-factor-enrolment-required" && challenge !== undefined) {
        return { kind: "enrol", challenge, codeSentTo: text(answer?.error, "codeSentTo") ?? "" };
      }
      return refused(answer);
    },

    /** The second step: a code from the app, or one of the recovery codes. */
    async secondFactor(challenge: string, kind: "TOTP" | "RECOVERY_CODE", code: string): Promise<SignedIn | Refused> {
      const answer = await ask(() => client.POST("/auth/second-factor", { body: { challenge, kind, code } }));
      return answer?.response.ok === true ? signedIn(answer.data) : refused(answer);
    },

    /** The first sign-in, step 1: the emailed code shows the address is the person's. IAM answers with the app's key. */
    async startEnrolment(
      challenge: string,
      inboxCode: string,
    ): Promise<{ readonly kind: "key"; readonly secret: string; readonly otpauthUri: string } | Refused> {
      const answer = await ask(() => client.POST("/auth/second-factor/enrolment", { body: { challenge, kind: "TOTP", inboxCode } }));
      const secret = text(answer?.data, "secret");
      const otpauthUri = text(answer?.data, "otpauthUri");
      if (answer?.response.ok === true && secret !== undefined && otpauthUri !== undefined) return { kind: "key", secret, otpauthUri };
      return answer?.response.ok === true ? { kind: "refused", refusal: "unavailable" } : refused(answer);
    },

    /**
     * The first sign-in, step 2: the app's first code proves it is set up. IAM answers with the recovery codes; the
     * sign-in is then finished at once, before the challenge can run out while the person keeps the codes. The app is
     * set up whatever the finishing answer, so the codes are never lost: without a session, the person signs in again
     * with the app once they have kept them.
     */
    async confirmEnrolment(challenge: string, code: string): Promise<Enrolled | Refused> {
      const answer = await ask(() => client.POST("/auth/second-factor/enrolment/confirm", { body: { challenge, kind: "TOTP", code } }));
      if (answer?.response.ok !== true) return refused(answer);
      const codes = field(answer.data, "recoveryCodes");
      const recoveryCodes = Array.isArray(codes) ? codes.filter((one): one is string => typeof one === "string") : [];
      const finished = await ask(() => client.POST("/auth/second-factor", { body: { challenge } }));
      return { kind: "enrolled", recoveryCodes, session: finished?.response.ok === true ? signedIn(finished.data) : undefined };
    },

    /** "Forgot your password?": IAM emails a code if the address has a sign-in, and answers the same either way. */
    async requestPasswordCode(email: string): Promise<{ readonly kind: "sent" } | Refused> {
      const answer = await ask(() => client.POST("/auth/request-forgot-password-ott", { body: { email } }));
      return answer?.response.ok === true ? { kind: "sent" } : refused(answer);
    },

    /** A new password, with the emailed code. */
    async choosePassword(ott: string, newPassword: string, confirmPassword: string): Promise<{ readonly kind: "saved" } | Refused> {
      const answer = await ask(() => client.POST("/auth/forgot-password", { body: { ott, newPassword, confirmPassword } }));
      return answer?.response.ok === true ? { kind: "saved" } : refused(answer);
    },
  };
}

/**
 * A password IAM asked the person to change, once signed in: their current one and the new. The access token from
 * sign-in lives 15 minutes; when it has run out, it is renewed once from the session cookie and the change sent again.
 * A session that has run out too means signing in again.
 */
export async function changePassword(
  accessToken: string | undefined,
  currentPassword: string,
  newPassword: string,
  options: Omit<ClientOptions, "accessToken"> = {},
): Promise<{ readonly kind: "saved" } | Refused> {
  let token = accessToken;
  const client = authClient({ ...options, accessToken: () => token });
  const change = () => ask(() => client.POST("/auth/change-password", { body: { currentPassword, newPassword } }));
  let answer = await change();
  if (answer?.response.status === 401) {
    const renewed = await ask(() => client.POST("/auth/refresh", { body: {} }));
    token = text(renewed?.data, "accessToken");
    if (renewed?.response.ok !== true || token === undefined) return { kind: "refused", refusal: "expired" };
    answer = await change();
  }
  return answer?.response.ok === true ? { kind: "saved" } : refused(answer);
}

export type SignInApi = ReturnType<typeof signInApi>;
