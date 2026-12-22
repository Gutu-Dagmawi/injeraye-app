import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Alert, Checklist, EmptyState, initials, Monogram, QrCode, qrPath, Steps } from "@/ui/content";
import { Button, ChoiceGroup, CodeField, normaliseCode, PasswordField, TextField } from "@/ui/controls";
import { Icon } from "@/ui/icon";
import { AccountMenu, AccountPanel, NavLink, SideNav } from "@/ui/navigation";

/**
 * The base components keep the promises a screen relies on: every control is named by words a person can see, an
 * error is said in words and tied to its control, and a sign beside words is hidden so it is not read twice. Drawn
 * to static markup, as the server first sends them.
 */

const html = (element: React.ReactElement) => renderToStaticMarkup(element);
const attribute = (markup: string, tag: string, name: string): string | undefined =>
  new RegExp(`<${tag}\\b[^>]*\\s${name}="([^"]*)"`, "i").exec(markup)?.[1];

describe("TextField", () => {
  it("ties its label to its input", () => {
    const markup = html(<TextField label="Where did you last work?" />);
    const id = attribute(markup, "input", "id");
    expect(id).toBeDefined();
    expect(attribute(markup, "label", "for")).toBe(id);
  });

  it("says what went wrong, in words tied to the field", () => {
    const markup = html(<TextField label="Email" isInvalid errorMessage="Enter an email address." />);
    expect(attribute(markup, "input", "aria-invalid")).toBe("true");
    expect(markup).toContain("Enter an email address.");
  });

  it("shows no error while the field is valid", () => {
    expect(html(<TextField label="Email" errorMessage="Enter an email address." />)).not.toContain("Enter an email address.");
  });
});

describe("ChoiceGroup", () => {
  const choices = [
    { id: "yes", label: "Yes, I can" },
    { id: "no", label: "No" },
  ];

  it("is a radio group named by its question, with one radio per choice", () => {
    const markup = html(<ChoiceGroup label="Can you work night shifts?" choices={choices} />);
    expect(attribute(markup, "div", "role")).toBe("radiogroup");
    const labelledBy = attribute(markup, "div", "aria-labelledby");
    expect(labelledBy).toBeDefined();
    expect(markup).toContain(`id="${labelledBy ?? ""}"`);
    expect(markup.match(/type="radio"/g)).toHaveLength(2);
  });

  it("says what went wrong when no choice was made", () => {
    const markup = html(<ChoiceGroup label="Can you work night shifts?" choices={choices} isInvalid errorMessage="Please choose one." />);
    expect(markup).toContain("Please choose one.");
  });
});

describe("Button and Icon", () => {
  it("is a real button, and hides the icon beside its words", () => {
    const markup = html(
      <Button variant="primary" icon="calendar">
        Propose interview times
      </Button>,
    );
    expect(markup).toMatch(/^<button\b/);
    expect(attribute(markup, "svg", "aria-hidden")).toBe("true");
  });

  it("names an icon that stands alone", () => {
    const markup = html(<Icon name="search" label="Search" />);
    expect(attribute(markup, "svg", "role")).toBe("img");
    expect(attribute(markup, "svg", "aria-label")).toBe("Search");
  });
});

describe("content", () => {
  it("takes initials from the first two words, in either script", () => {
    expect(initials("Liya Tesfaye")).toBe("LT");
    expect(initials("ሊያ ተስፋዬ")).toBe("ሊተ");
    expect(initials("  Hanna  ")).toBe("H");
    expect(initials("Liya Tesfaye Bekele")).toBe("LT");
  });

  it("marks the steps done, and is hidden when the words sit beside it", () => {
    const markup = html(<Steps done={2} total={3} />);
    expect(markup.match(/<span/g)).toHaveLength(3);
    expect(attribute(markup, "div", "aria-hidden")).toBe("true");
    expect(attribute(html(<Steps done={4} total={6} label="Step 4 of 6" />), "div", "aria-label")).toBe("Step 4 of 6");
  });
});

describe("CodeField", () => {
  it("is one field for the whole code, named by its label, with the boxes hidden from a screen reader", () => {
    const markup = html(<CodeField label="Code" groups={[3, 3]} characters="digits" value="4829" onChange={() => undefined} />);
    expect(markup.match(/<input\b/g)).toHaveLength(1);
    expect(attribute(markup, "label", "for")).toBe(attribute(markup, "input", "id"));
    expect(attribute(markup, "input", "autocomplete")).toBe("one-time-code");
    expect(attribute(markup, "input", "inputmode")).toBe("numeric");
    expect(markup).toContain('aria-hidden="true"');
  });

  it("forgives a pasted code's dash, spaces and small letters, and keeps no more than the boxes", () => {
    expect(normaliseCode(" k7qm-3xpa ", "letters", 8)).toBe("K7QM3XPA");
    expect(normaliseCode("482 931 7", "digits", 6)).toBe("482931");
    expect(normaliseCode("48a2", "digits", 6)).toBe("482");
    expect(normaliseCode("K7QM-3XP0 1IL0", "letters", 8)).toBe("K7QM3XP");
  });
});

describe("PasswordField", () => {
  it("hides the password, and offers a button to show it", () => {
    const markup = html(<PasswordField label="Password" autoComplete="current-password" showLabel="Show" hideLabel="Hide" />);
    expect(attribute(markup, "input", "type")).toBe("password");
    expect(markup).toMatch(/<button\b[^>]*>.*Show<\/button>/);
  });
});

describe("Alert and Checklist", () => {
  it("says a refusal as soon as it appears", () => {
    expect(attribute(html(<Alert title="The email or password is not right." />), "div", "role")).toBe("alert");
  });

  it("says each rule's state in words, not only by its sign", () => {
    const markup = html(
      <Checklist
        title="Your password needs"
        doneLabel="done"
        todoLabel="still needed"
        items={[
          { text: "A number (0–9)", done: true },
          { text: "A sign", done: false },
        ]}
      />,
    );
    expect(markup).toContain("done");
    expect(markup).toContain("still needed");
  });
});

describe("QrCode", () => {
  it("draws the same code for the same address, named for a screen reader", () => {
    const value = "otpauth://totp/injeraye:hana%40injeraye.test?secret=JBSWY3DPEHPK3PXP&issuer=injeraye";
    expect(qrPath(value)).toEqual(qrPath(value));
    expect(qrPath(value).path).toMatch(/^M\d/);
    const markup = html(<QrCode value={value} label="Square code to scan" />);
    expect(attribute(markup, "svg", "role")).toBe("img");
    expect(attribute(markup, "svg", "aria-label")).toBe("Square code to scan");
  });
});

describe("navigation", () => {
  const noop = () => undefined;
  const actions = [
    { id: "language", icon: "globe" as const, label: "አማርኛ", lang: "am", onAction: noop },
    { id: "sign-out", icon: "exit" as const, label: "Sign out", onAction: noop },
  ];

  it("names the rail, and marks the page open now for a screen reader as well as the eye", () => {
    const markup = html(
      <SideNav label="Office" header="injeraye office" footer="Hana">
        <NavLink href="/office" icon="home" current>
          Home
        </NavLink>
        <NavLink href="/office/requests" icon="home" current={false}>
          Requests
        </NavLink>
      </SideNav>,
    );
    expect(attribute(markup, "nav", "aria-label")).toBe("Office");
    expect(markup).toMatch(/<a(?=[^>]*aria-current="page")[^>]*href="\/office"/);
    expect(markup).not.toMatch(/<a(?=[^>]*aria-current)[^>]*href="\/office\/requests"/);
  });

  it("shows the person by email and their first role, on a button that opens their menu", () => {
    const markup = html(
      <AccountMenu email="hana@injeraye.test" roles={["Administrator", "Recruiter"]} actions={actions} signedInLabel="Signed in as" />,
    );
    expect(markup).toContain("hana@injeraye.test");
    expect(markup).toContain("Administrator");
    expect(markup).not.toContain("Recruiter");
    expect(attribute(markup, "button", "aria-haspopup")).toBe("true");
  });

  it("lays every action out as a button in the phone's sheet, a language's name marked in that language", () => {
    const markup = html(<AccountPanel email="hana@injeraye.test" roles={["Administrator", "Recruiter"]} actions={actions} />);
    expect(markup.match(/<button/g)).toHaveLength(2);
    expect(markup).toContain('<span lang="am">አማርኛ</span>');
    expect(markup).toContain("Recruiter");
  });
});

describe("Monogram and EmptyState", () => {
  it("hides the initials, which the words beside them already say", () => {
    expect(attribute(html(<Monogram name="hana@injeraye.test" size="small" />), "span", "aria-hidden")).toBe("true");
  });

  it("says what will fill an empty place, its sign hidden", () => {
    const markup = html(<EmptyState icon="home" title="Nothing to do yet">Each part arrives as it is built.</EmptyState>);
    expect(markup).toContain("Nothing to do yet");
    expect(attribute(markup, "svg", "aria-hidden")).toBe("true");
  });
});
