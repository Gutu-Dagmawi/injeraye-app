import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hardcodedText } from "@gutu-dagmawi/trivium-i18n/checks/source";
import { filesUnder, isSource, rel, SRC } from "./architecture/sourceTree";

/**
 * No screen text in code. Every word a person reads comes from a catalog, in Amharic and English. The rule is the
 * language engine's own (`hardcodedText`): JSX text, text given to an attribute, and words hidden in a condition,
 * a join or a template.
 */

/**
 * The props of our own components, and of React Aria's and SVG's, that take a keyword and never words: a button's
 * `variant="primary"`, an icon's `name`, a status's `tone="ok"`, React Aria's `slot="description"`. The engine reads
 * every other string given to a prop as text.
 */
const NON_TEXT_PROPS = [
  "variant",
  "size",
  "icon",
  "tone",
  "slot",
  "selectionMode",
  "strokeLinecap",
  "strokeLinejoin",
  "shapeRendering",
  "characters",
  "translate",
  "autoCapitalize",
  "autoCorrect",
  "placement",
];

describe("no screen text in code", () => {
  it("writes no word a person reads in a component", () => {
    const found = filesUnder(SRC, (name) => isSource(name) && name.endsWith(".tsx")).flatMap((file) =>
      hardcodedText(rel(file), readFileSync(file, "utf8"), { nonTextProps: NON_TEXT_PROPS }),
    );
    expect(found, "Put the words in the unit's messages/en.json and messages/am.json.").toEqual([]);
  });

  it("finds a word when one is planted", () => {
    expect(hardcodedText("planted.tsx", "export const A = () => <h1>Welcome back</h1>;").length).toBeGreaterThan(0);
  });

  it("lets a keyword through, and still finds the words beside it", () => {
    const found = hardcodedText("planted.tsx", 'export const A = () => <Button variant="primary" label="Save" />;', { nonTextProps: NON_TEXT_PROPS });
    expect(found.join("\n")).toContain('"Save"');
    expect(found.join("\n")).not.toContain('"primary"');
  });
});
