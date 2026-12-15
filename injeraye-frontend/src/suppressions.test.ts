import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { filesUnder, isSource, rel, SRC } from "./architecture/sourceTree";

/**
 * Lint and type suppressions hold at zero. A suppression list becomes the place a hard problem goes to be forgotten,
 * so there is none: fix the code, not the warning. A comment that mutes the type checker is a suppression too.
 */

const ROOT = path.resolve(SRC, "..");

/** Built from pieces, so this file does not hold the very text it forbids. */
const MUTES = [
  ["eslint", "-disable"],
  ["@ts", "-ignore"],
  ["@ts", "-expect-error"],
  ["@ts", "-nocheck"],
].map((pieces) => pieces.join(""));

const mutes = (source: string): string[] => MUTES.filter((text) => source.includes(text));

describe("suppressions hold at zero", () => {
  it("keeps eslint-suppressions.json empty", () => {
    expect(JSON.parse(readFileSync(path.join(ROOT, "eslint-suppressions.json"), "utf8"))).toEqual({});
  });

  it("has no comment that mutes the linter or the type checker", () => {
    const found = filesUnder(SRC, isSource).flatMap((file) => mutes(readFileSync(file, "utf8")).map((text) => `${rel(file)} :: ${text}`));
    expect(found, "Fix the code. There is no list to add a suppression to.").toEqual([]);
  });

  it("has the linter report an unused disable directive, so a stale one cannot linger", () => {
    expect(readFileSync(path.join(ROOT, "eslint.config.mjs"), "utf8")).toContain('reportUnusedDisableDirectives: "error"');
  });

  it("finds a mute when one is planted", () => {
    const planted = MUTES[1] ?? "";
    expect(mutes(`// ${planted}\nconst x: number = "a";`)).toEqual([planted]);
    expect(mutes("const fine = 1;")).toEqual([]);
  });
});
