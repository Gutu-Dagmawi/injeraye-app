import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { authClient } from "@/clients/api";
import { LanguageProvider, type Language } from "@/shared/i18n";
import { signInApi } from "./api";
import { signInMessages } from "./messages";
import { ChooseStep } from "./PasswordSteps";
import { ScanStep } from "./SetupSteps";
import { SignInStep } from "./SignInSteps";

/**
 * The steps as the server first sends them: every field named by words a person sees, the right autocomplete for a
 * password manager and a phone, and the link IAM's emails tell people to choose, word for word.
 */

const silent = signInApi(
  authClient({
    fetch: () => Promise.reject(new Error("A step drawn on the server calls nothing.")),
  }),
);
const nothing = () => undefined;

function draw(language: Language, element: React.ReactElement): string {
  return renderToStaticMarkup(<LanguageProvider language={language}>{element}</LanguageProvider>);
}

const tags = (markup: string, tag: string): string[] => markup.match(new RegExp(`<${tag}\\b[^>]*>`, "g")) ?? [];
const attribute = (tag: string, name: string): string | undefined => new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1];

function signIn(language: Language): string {
  return draw(
    language,
    <SignInStep
      api={silent}
      email=""
      onEmail={nothing}
      takeFocus={false}
      onCode={nothing}
      onEnrol={nothing}
      onSignedIn={nothing}
      onForgot={nothing}
    />,
  );
}

describe("the sign-in step", () => {
  it("asks for the email and password, each with a label, for a password manager to fill", () => {
    const inputs = tags(signIn("en"), "input");
    expect(inputs.map((input) => attribute(input, "autocomplete"))).toEqual(["username", "current-password"]);
    expect(attribute(inputs[1] ?? "", "type")).toBe("password");
    for (const input of inputs) expect(signIn("en")).toContain(`for="${attribute(input, "id") ?? "missing"}"`);
  });

  it.each([
    ["en", "en.json"],
    ["am", "am.json"],
  ] as const)("names the link in %s exactly as IAM's email does", (language, file) => {
    const email = readFileSync(path.resolve(import.meta.dirname, "../../../../injeraye-backend/src/main/resources/messages/emails", file), "utf8");
    const named = /“([^”]+)”/.exec(email)?.[1];
    expect(named).toBe(signInMessages.translator(language)("sign-in.forgot"));
    expect(signIn(language)).toContain(named);
  });
});

describe("choosing a password", () => {
  const markup = draw("am", <ChooseStep api={silent} email="hana@injeraye.test" sent takeFocus={false} onSaved={nothing} onBack={nothing} />);

  it("takes the emailed code in one field a phone can fill from the email", () => {
    const code = tags(markup, "input").find((input) => attribute(input, "autocomplete") === "one-time-code");
    expect(code).toBeDefined();
  });

  it("ties the rules to the new password, so a screen reader reads them with it", () => {
    const fresh = tags(markup, "input").filter((input) => attribute(input, "autocomplete") === "new-password");
    expect(fresh).toHaveLength(2);
    const described = attribute(fresh[0] ?? "", "aria-describedby") ?? "";
    expect(described.split(" ").some((id) => markup.includes(`<div id="${id}"`))).toBe(true);
  });
});

describe("adding the app", () => {
  const markup = draw(
    "en",
    <ScanStep
      api={silent}
      challenge="c"
      secret="JBSWY3DPEHPK3PXP"
      otpauthUri="otpauth://totp/injeraye:hana%40injeraye.test?secret=JBSWY3DPEHPK3PXP&issuer=injeraye"
      takeFocus={false}
      onEnrolled={nothing}
      onExpired={nothing}
    />,
  );

  it("draws the square to scan, named for a screen reader, and the key in groups of four", () => {
    expect(tags(markup, "svg").some((svg) => attribute(svg, "role") === "img" && attribute(svg, "aria-label") !== undefined)).toBe(true);
    expect(markup).toContain("<span>JBSW</span><span>Y3DP</span>");
  });

  it("names the code boxes by the step's own words", () => {
    const code = tags(markup, "input").find((input) => attribute(input, "autocomplete") === "one-time-code");
    expect(attribute(code ?? "", "inputmode")).toBe("numeric");
    expect(markup).toContain(signInMessages.translator("en")("sign-in.setup2.enter"));
  });
});
