import { describe, expect, it } from "vitest";
import { emailedCode, keyGroups } from "./codes";
import { emailMissingOrInvalid, looksLikeEmail, passwordAcceptable, passwordRulesMet } from "./rules";

/** The password rules shown while a person types are IAM's own (`StrongPassword`), character for character. */
describe("password rules", () => {
  it("accepts the password the backend's own sign-in test uses", () => {
    expect(passwordAcceptable("Sunrise-over-Entoto-2026")).toBe(true);
  });

  it("says which rule is still missing", () => {
    expect(passwordRulesMet("sunrise-over-entoto-2026")).toEqual({ length: true, capital: false, small: true, number: true, sign: true });
    expect(passwordRulesMet("Sunrise1!")).toMatchObject({ length: false });
    expect(passwordRulesMet("SunriseOverEntoto2026")).toMatchObject({ sign: false });
  });

  it("counts an Amharic letter as a sign, as IAM does, so a password in Amharic letters alone cannot pass", () => {
    expect(passwordRulesMet("ጤናይስጥልኝ2026ሰላም")).toEqual({ length: true, capital: false, small: false, number: true, sign: true });
    expect(passwordAcceptable("Entoto2026ጤናይስጥልኝ")).toBe(true);
  });

  it("refuses a password longer than 128 characters", () => {
    expect(passwordAcceptable(`Aa1!${"x".repeat(125)}`)).toBe(false);
    expect(passwordAcceptable(`Aa1!${"x".repeat(124)}`)).toBe(true);
  });
});

describe("codes", () => {
  it("gives an emailed code back with the dash the email shows", () => {
    expect(emailedCode("K7QM3XPA")).toBe("K7QM-3XPA");
  });

  it("sets the app's key out in groups of four", () => {
    expect(keyGroups("JBSWY3DPEHPK3PXPMZXW6YTBOI4GK5QA")).toEqual(["JBSW", "Y3DP", "EHPK", "3PXP", "MZXW", "6YTB", "OI4G", "K5QA"]);
  });
});

describe("the email", () => {
  it("catches a missing @ before it is sent, and says nothing before the first try", () => {
    expect(looksLikeEmail(" hana@injeraye.test ")).toBe(true);
    expect(looksLikeEmail("hana.injeraye.test")).toBe(false);
    expect(looksLikeEmail("hana@")).toBe(false);
    expect(emailMissingOrInvalid(false, "")).toBeUndefined();
    expect(emailMissingOrInvalid(true, " ")).toBe("missing");
    expect(emailMissingOrInvalid(true, "hana.injeraye.test")).toBe("invalid");
    expect(emailMissingOrInvalid(true, "hana@injeraye.test")).toBeUndefined();
  });
});
