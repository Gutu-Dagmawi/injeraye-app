import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { filesUnder, isCss, isSource, rel, SRC } from "./architecture/sourceTree";

/**
 * The tokens keep their promises. Every pair of words and ground the design uses passes WCAG AA (4.5:1 for text,
 * 3:1 for the edge of a control), worked out from the values in tokens.css, so a change to a colour that breaks a
 * pair fails here. And every token a stylesheet or a component names is declared, so a typo cannot fall back to
 * nothing without a sound.
 */

const TOKENS = path.join(SRC, "app/tokens.css");

/** The custom properties declared in a stylesheet, by name. */
function declared(css: string): Map<string, string> {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return new Map([...body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1] ?? "", (m[2] ?? "").trim()]));
}

/** WCAG's relative luminance of a six-digit hex colour. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

const TEXT = 4.5;
const EDGE = 3;

/** Every pair the design puts together: [words or edge, the ground under it, the ratio it needs]. */
const PAIRS: readonly (readonly [string, string, number])[] = [
  ["--colour-text", "--colour-surface", TEXT],
  ["--colour-text", "--colour-ground", TEXT],
  ["--colour-text", "--colour-accent-wash", TEXT],
  ["--colour-text", "--colour-accent-tint", TEXT],
  ["--colour-text-muted", "--colour-surface", TEXT],
  ["--colour-text-muted", "--colour-ground", TEXT],
  ["--colour-text-muted", "--colour-accent-wash", TEXT],
  ["--colour-on-action", "--colour-action", TEXT],
  ["--colour-accent-text", "--colour-surface", TEXT],
  ["--colour-accent-text", "--colour-ground", TEXT],
  ["--colour-accent-text", "--colour-accent-tint", TEXT],
  ["--colour-accent-text", "--colour-accent-wash", TEXT],
  ["--colour-ok", "--colour-surface", TEXT],
  ["--colour-warn", "--colour-surface", TEXT],
  ["--colour-warn", "--colour-warn-tint", TEXT],
  ["--colour-danger", "--colour-surface", TEXT],
  ["--colour-field", "--colour-surface", EDGE],
  ["--colour-accent", "--colour-surface", EDGE],
  ["--colour-accent", "--colour-accent-wash", EDGE],
  ["--colour-danger", "--colour-accent-wash", EDGE],
];

describe("the design tokens", () => {
  const tokens = declared(readFileSync(TOKENS, "utf8"));

  it("works out contrast the way WCAG does", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#767676", "#ffffff")).toBeGreaterThan(4.5);
    expect(contrast("#777777", "#ffffff")).toBeLessThan(4.5);
  });

  it("passes WCAG AA for every pair of words and ground the design uses", () => {
    const failing = PAIRS.flatMap(([front, back, needed]) => {
      const f = tokens.get(front);
      const b = tokens.get(back);
      if (f === undefined || b === undefined || !/^#[0-9a-f]{6}$/i.test(f) || !/^#[0-9a-f]{6}$/i.test(b)) {
        return [`${front} on ${back}: both must be six-digit hex colours in tokens.css`];
      }
      const ratio = contrast(f, b);
      return ratio >= needed ? [] : [`${front} on ${back}: ${ratio.toFixed(2)}:1, needs ${String(needed)}:1`];
    });
    expect(failing).toEqual([]);
  });

  it("declares every token a stylesheet or a component names", () => {
    const named = [...filesUnder(SRC, isCss), ...filesUnder(SRC, isSource)].flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => ({ file: rel(file), token: m[1] ?? "" })),
    );
    expect(named.length).toBeGreaterThan(0);
    const missing = named.filter(({ token }) => !tokens.has(token)).map(({ file, token }) => `${file} :: ${token}`);
    expect(missing, "Use a token declared in src/app/tokens.css; a new one comes only through a design proposal.").toEqual([]);
  });
});
