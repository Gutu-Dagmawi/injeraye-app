import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

describe("the office's first check", () => {
  it("lets a browser with a session cookie through", () => {
    const request = new NextRequest("http://localhost:3090/office", { headers: { cookie: "__Host-iam-session=abc" } });
    expect(proxy(request).headers.get("x-middleware-next")).toBe("1");
  });

  it("sends a browser without one to sign in, and back to the page it asked for", () => {
    const answer = proxy(new NextRequest("http://localhost:3090/office/requests?stage=new"));
    expect(answer.status).toBe(307);
    expect(answer.headers.get("location")).toBe("http://localhost:3090/office/sign-in?next=%2Foffice%2Frequests%3Fstage%3Dnew");
  });

  it("does not ask to come back to the office's first page, which is where sign-in goes anyway", () => {
    expect(proxy(new NextRequest("http://localhost:3090/office")).headers.get("location")).toBe("http://localhost:3090/office/sign-in");
  });
});
