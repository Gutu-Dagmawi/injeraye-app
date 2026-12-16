import { describe, expect, it } from "vitest";
import { authClient } from "@/clients/api";
import { refusalOf, signInApi } from "./api";

/**
 * What each of IAM's answers means for the screen. The answers are IAM's own, as `StaffSignInIT` proves them on the
 * backend: a problem document whose `type` names the reason, with the challenge beside it when a second step is due.
 */

interface Sent {
  readonly path: string;
  readonly body: unknown;
}

function backend(...answers: readonly (Response | Error)[]) {
  const sent: Sent[] = [];
  const queue = [...answers];
  const fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : new Request(input, init);
    sent.push({ path: new URL(request.url).pathname, body: JSON.parse(await request.text()) as unknown });
    const answer = queue.shift();
    if (answer === undefined) throw new Error("The test gave no answer for this call.");
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { api: signInApi(authClient({ baseUrl: "http://localhost/api", fetch })), sent };
}

const problem = (status: number, reason: string, extra: Record<string, unknown> = {}) =>
  new Response(JSON.stringify({ type: `urn:trivium:iam:${reason}`, status, ...extra }), {
    status,
    headers: { "Content-Type": "application/problem+json" },
  });

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
const done = () => new Response(null, { status: 204 });

describe("signing in", () => {
  it("asks for the app's code when IAM wants the second step", async () => {
    const { api, sent } = backend(problem(403, "second-factor-required", { challenge: "c-1", factors: ["TOTP"] }));
    expect(await api.signIn("hana@injeraye.test", "Sunrise-over-Entoto-2026")).toEqual({ kind: "code", challenge: "c-1" });
    expect(sent).toEqual([{ path: "/api/auth/login", body: { email: "hana@injeraye.test", password: "Sunrise-over-Entoto-2026" } }]);
  });

  it("starts the first day's set-up when the app is not set up yet", async () => {
    const { api } = backend(problem(403, "second-factor-enrolment-required", { challenge: "c-2", codeSentTo: "ha•••@injeraye.test" }));
    expect(await api.signIn("hana@injeraye.test", "x")).toEqual({ kind: "enrol", challenge: "c-2", codeSentTo: "ha•••@injeraye.test" });
  });

  it("says a wrong email or password the same way, whichever it was", async () => {
    const { api } = backend(problem(401, "bad-credentials"));
    expect(await api.signIn("hana@injeraye.test", "x")).toEqual({ kind: "refused", refusal: "wrong" });
  });

  it("asks to wait after too many tries, and says when it cannot reach the server", async () => {
    expect(await backend(problem(429, "rate-limit-exceeded")).api.signIn("a@injeraye.test", "x")).toEqual({ kind: "refused", refusal: "too-many" });
    expect(await backend(new TypeError("offline")).api.signIn("a@injeraye.test", "x")).toEqual({ kind: "refused", refusal: "unavailable" });
    expect(await backend(problem(500, "internal-error")).api.signIn("a@injeraye.test", "x")).toEqual({ kind: "refused", refusal: "unavailable" });
  });
});

describe("the second step", () => {
  it("sends the app's code and opens the session", async () => {
    const { api, sent } = backend(ok({ accessToken: "t", mustChangePassword: false }));
    expect(await api.secondFactor("c-1", "TOTP", "482931")).toEqual({ kind: "signed-in", accessToken: "t", mustChangePassword: false });
    expect(sent[0]).toEqual({ path: "/api/auth/second-factor", body: { challenge: "c-1", kind: "TOTP", code: "482931" } });
  });

  it("tells a wrong code from a sign-in that ran out of time", async () => {
    expect(await backend(problem(400, "invalid-code")).api.secondFactor("c", "TOTP", "1")).toEqual({ kind: "refused", refusal: "wrong" });
    expect(await backend(problem(400, "invalid-challenge")).api.secondFactor("c", "TOTP", "1")).toEqual({ kind: "refused", refusal: "expired" });
    expect(await backend(problem(429, "second-factor-paused")).api.secondFactor("c", "TOTP", "1")).toEqual({ kind: "refused", refusal: "too-many" });
  });

  it("passes on IAM's request to change the password first", async () => {
    const { api } = backend(ok({ accessToken: "t", mustChangePassword: true }));
    expect(await api.secondFactor("c", "RECOVERY_CODE", "ABCDE-23456")).toMatchObject({ mustChangePassword: true });
  });
});

describe("the first day's set-up", () => {
  it("sends the emailed code and gets the app's key", async () => {
    const { api, sent } = backend(ok({ secret: "JBSWY3DP", otpauthUri: "otpauth://totp/injeraye:hana?secret=JBSWY3DP" }));
    expect(await api.startEnrolment("c-2", "K7QM-3XPA")).toEqual({
      kind: "key",
      secret: "JBSWY3DP",
      otpauthUri: "otpauth://totp/injeraye:hana?secret=JBSWY3DP",
    });
    expect(sent[0]?.body).toEqual({ challenge: "c-2", kind: "TOTP", inboxCode: "K7QM-3XPA" });
  });

  it("confirms the app and finishes the sign-in at once, before the challenge runs out", async () => {
    const { api, sent } = backend(ok({ recoveryCodes: ["ABCDE-23456", "FGHJK-78923"] }), ok({ accessToken: "t" }));
    expect(await api.confirmEnrolment("c-2", "482931")).toEqual({
      kind: "enrolled",
      recoveryCodes: ["ABCDE-23456", "FGHJK-78923"],
      session: { kind: "signed-in", accessToken: "t", mustChangePassword: false },
    });
    expect(sent.map((call) => call.path)).toEqual(["/api/auth/second-factor/enrolment/confirm", "/api/auth/second-factor"]);
    expect(sent[1]?.body).toEqual({ challenge: "c-2" });
  });

  it("says a wrong emailed code as a wrong code", async () => {
    expect(await backend(problem(400, "invalid-ott")).api.startEnrolment("c", "AAAA-BBBB")).toEqual({ kind: "refused", refusal: "wrong" });
  });
});

describe("a forgotten password", () => {
  it("asks IAM for a code, which answers the same whether or not the address has a sign-in", async () => {
    const { api, sent } = backend(done());
    expect(await api.requestPasswordCode("hana@injeraye.test")).toEqual({ kind: "sent" });
    expect(sent[0]).toEqual({ path: "/api/auth/request-forgot-password-ott", body: { email: "hana@injeraye.test" } });
  });

  it("saves the new password with the emailed code, and says why IAM refused one", async () => {
    const { api, sent } = backend(done());
    expect(await api.choosePassword("K7QM-3XPA", "Sunrise-over-Entoto-2026", "Sunrise-over-Entoto-2026")).toEqual({ kind: "saved" });
    expect(sent[0]?.body).toEqual({ ott: "K7QM-3XPA", newPassword: "Sunrise-over-Entoto-2026", confirmPassword: "Sunrise-over-Entoto-2026" });
    expect(refusalOf(400, { type: "urn:trivium:iam:password-reused" })).toBe("reused");
    expect(refusalOf(400, { type: "urn:trivium:iam:validation-failed" })).toBe("rules");
    expect(refusalOf(400, { type: "urn:trivium:iam:invalid-ott" })).toBe("wrong");
  });

  it("does not trust a reason from anywhere but IAM", () => {
    expect(refusalOf(400, { type: "urn:other:bad-credentials" })).toBe("unavailable");
    expect(refusalOf(400, "not a problem document")).toBe("unavailable");
  });
});
