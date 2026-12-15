import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { initials, Steps } from "@/ui/content";
import { Button, ChoiceGroup, TextField } from "@/ui/controls";
import { Icon } from "@/ui/icon";

/**
 * The base components keep the promises a screen relies on: every control is named by words a person can see, an
 * error is said in words and tied to its control, and a sign beside words is hidden so it is not read twice. Drawn
 * to static markup, as the server first sends them.
 */

const html = (element: React.ReactElement) => renderToStaticMarkup(element);
const attribute = (markup: string, tag: string, name: string): string | undefined =>
  new RegExp(`<${tag}\\b[^>]*\\s${name}="([^"]*)"`).exec(markup)?.[1];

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
