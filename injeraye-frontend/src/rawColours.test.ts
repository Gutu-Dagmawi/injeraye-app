import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filesUnder, isCss, isSource, rel, SRC } from "./architecture/sourceTree";

/**
 * Every colour is a token. A colour written anywhere but `app/tokens.css` is refused, so the look changes in one
 * place and a new colour arrives only through a design proposal. CSS comments are skipped: they may name a colour
 * to explain a choice.
 */

const TOKENS = "app/tokens.css";
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
/** In code, a hex colour is only ever a string, so `#main` as a link stays legal while `"#fff"` does not. */
const HEX_IN_STRING = /["'`]#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})["'`]/g;
const FUNCTIONS = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\s*\(/g;

function rawColours(text: string, kind: "css" | "code"): string[] {
  const body = kind === "css" ? text.replace(/\/\*[\s\S]*?\*\//g, "") : text;
  const hex = body.match(kind === "css" ? HEX : HEX_IN_STRING) ?? [];
  return [...hex, ...(body.match(FUNCTIONS) ?? [])];
}

describe("every colour is a token", () => {
  it("writes no raw colour outside tokens.css", () => {
    const found = [
      ...filesUnder(SRC, isCss)
        .filter((file) => rel(file) !== TOKENS)
        .flatMap((file) => rawColours(readFileSync(file, "utf8"), "css").map((c) => `${rel(file)} :: ${c}`)),
      ...filesUnder(SRC, isSource).flatMap((file) => rawColours(readFileSync(file, "utf8"), "code").map((c) => `${rel(file)} :: ${c}`)),
    ];
    expect(found, "Use a token from src/app/tokens.css. A new colour comes only through a design proposal.").toEqual([]);
  });

  it("finds a raw colour when one is planted", () => {
    expect(rawColours(".a { color: #fff; background: rgb(0 0 0); }", "css")).toEqual(["#fff", "rgb("]);
    expect(rawColours("/* #fff explained */ .a { color: var(--colour-text); }", "css")).toEqual([]);
    expect(rawColours('const c = "#1f5f8b"; const s = "hsl(10 20% 30%)";', "code")).toEqual(['"#1f5f8b"', "hsl("]);
    expect(rawColours('<a href="#main">', "code")).toEqual([]);
  });
});
