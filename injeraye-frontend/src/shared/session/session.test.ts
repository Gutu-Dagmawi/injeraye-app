import { describe, expect, it } from "vitest";
import { safeNext, signInAddress } from ".";

describe("the page to return to after signing in", () => {
  it("keeps one of the office's own pages", () => {
    expect(safeNext("/office")).toBe("/office");
    expect(safeNext("/office/requests?stage=new")).toBe("/office/requests?stage=new");
  });

  it("never leaves the office, and never loops back to sign-in", () => {
    for (const next of [undefined, null, "", "https://example.test/office", "//example.test/office", "/officers", "/employer", "/office\\..\\x", "/office/sign-in", "/office/sign-in?next=/office"]) {
      expect(safeNext(next)).toBe("/office");
    }
  });

  it("writes the sign-in address with where to return and why", () => {
    expect(signInAddress("/office")).toBe("/office/sign-in");
    expect(signInAddress("/office/requests")).toBe("/office/sign-in?next=%2Foffice%2Frequests");
    expect(signInAddress("/office", "ended")).toBe("/office/sign-in?reason=ended");
    expect(signInAddress("//evil.test", "ended")).toBe("/office/sign-in?reason=ended");
  });
});
