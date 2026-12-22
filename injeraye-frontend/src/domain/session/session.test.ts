import { describe, expect, it } from "vitest";
import { createSession } from ".";

interface Call {
  readonly path: string;
  readonly bearer: string | null;
}

/** Answers as IAM and the office would, one answer per call, in order; records what was asked. */
function backend(...answers: readonly (Response | Error)[]) {
  const calls: Call[] = [];
  const queue = [...answers];
  const fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : new Request(input, init);
    calls.push({ path: new URL(request.url).pathname, bearer: request.headers.get("Authorization") });
    await Promise.resolve();
    const answer = queue.shift();
    if (answer === undefined) throw new Error("The test gave no answer for this call.");
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { session: createSession({ baseUrl: "http://localhost/api", fetch }), calls };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const token = (value: string) => json(200, { accessToken: value, mustChangePassword: false });
const me = () => json(200, { data: { email: "hana@injeraye.test", roles: ["ADMINISTRATOR"] } });
const signedIn = { kind: "signed-in", member: { email: "hana@injeraye.test", roles: ["ADMINISTRATOR"] } };

describe("the office's session", () => {
  it("renews the session from its cookie, then asks who is signed in", async () => {
    const { session, calls } = backend(token("t-1"), me());
    expect(await session.whoIsSignedIn()).toEqual(signedIn);
    expect(calls).toEqual([
      { path: "/api/auth/refresh", bearer: null },
      { path: "/api/office/me", bearer: "Bearer t-1" },
    ]);
  });

  it("renews once when asked twice at once, since IAM's refresh token is single-use", async () => {
    const { session, calls } = backend(token("t-1"), me(), me());
    const [first, second] = await Promise.all([session.whoIsSignedIn(), session.whoIsSignedIn()]);
    expect(first).toEqual(signedIn);
    expect(second).toEqual(signedIn);
    expect(calls.filter((call) => call.path === "/api/auth/refresh")).toHaveLength(1);
  });

  it("uses the token sign-in just received, without renewing", async () => {
    const { session, calls } = backend(me());
    session.remember("t-0");
    expect(await session.whoIsSignedIn()).toEqual(signedIn);
    expect(calls).toEqual([{ path: "/api/office/me", bearer: "Bearer t-0" }]);
  });

  it("renews a token that has run out, and asks again", async () => {
    const { session, calls } = backend(json(401, {}), token("t-2"), me());
    session.remember("t-old");
    expect(await session.whoIsSignedIn()).toEqual(signedIn);
    expect(calls.map((call) => call.bearer)).toEqual(["Bearer t-old", "Bearer t-old", "Bearer t-2"]);
  });

  it("is signed out when the session cannot be renewed, or the account is not staff's", async () => {
    expect(await backend(json(401, { type: "urn:trivium:iam:invalid-refresh-token" })).session.whoIsSignedIn()).toEqual({ kind: "signed-out" });
    expect(await backend(token("t-1"), json(403, {})).session.whoIsSignedIn()).toEqual({ kind: "signed-out" });
  });

  it("says when the server cannot be reached, rather than signing the person out", async () => {
    expect(await backend(new TypeError("offline")).session.whoIsSignedIn()).toEqual({ kind: "unavailable" });
    expect(await backend(json(503, {})).session.whoIsSignedIn()).toEqual({ kind: "unavailable" });
  });

  it("ends the session in IAM when signing out, and forgets the token", async () => {
    const { session, calls } = backend(json(200, {}));
    session.remember("t-1");
    expect(await session.signOut()).toBe(true);
    expect(calls).toEqual([{ path: "/api/auth/logout", bearer: "Bearer t-1" }]);
    expect(session.accessToken()).toBeUndefined();
  });

  it("counts a session that had already ended as signed out", async () => {
    expect(await backend(json(401, {})).session.signOut()).toBe(true);
  });

  it("says when signing out did not happen, so nobody walks away from a live session", async () => {
    for (const answer of [new TypeError("offline"), json(503, {}), json(403, {})]) {
      const { session } = backend(answer);
      session.remember("t-1");
      expect(await session.signOut()).toBe(false);
      expect(session.accessToken()).toBe("t-1");
    }
  });
});
