import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hardcodedText } from "@gutu-dagmawi/trivium-i18n/checks/source";
import { filesUnder, isSource, rel, SRC } from "./architecture/sourceTree";

/**
 * No screen text in code. Every word a person reads comes from a catalog, in Amharic and English. The rule is the
 * language engine's own (`hardcodedText`): JSX text, text given to an attribute, and words hidden in a condition,
 * a join or a template.
 */

describe("no screen text in code", () => {
  it("writes no word a person reads in a component", () => {
    const found = filesUnder(SRC, (name) => isSource(name) && name.endsWith(".tsx")).flatMap((file) =>
      hardcodedText(rel(file), readFileSync(file, "utf8")),
    );
    expect(found, "Put the words in the unit's messages/en.json and messages/am.json.").toEqual([]);
  });

  it("finds a word when one is planted", () => {
    expect(hardcodedText("planted.tsx", "export const A = () => <h1>Welcome back</h1>;").length).toBeGreaterThan(0);
  });
});
