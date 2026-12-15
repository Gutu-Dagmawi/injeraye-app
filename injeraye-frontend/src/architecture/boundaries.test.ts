import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkTree, realRules, type RuleName, type Rules } from "./importGraph";
import { SRC } from "./sourceTree";

/**
 * The layer map holds on the real tree, and each rule is proven to bite on a small tree planted for the test.
 * A planted tree uses the real map, so the proof is of the very rules the real check runs.
 */

const planted: string[] = [];
afterEach(() => {
  for (const dir of planted.splice(0)) rmSync(dir, { recursive: true, force: true });
});

const RULES: Rules = { ...realRules(SRC), dependencies: ["react", "next", "@gutu-dagmawi/trivium-i18n"] };

/** A `src/` tree in a temporary folder, from `src`-relative paths to their text. */
function plant(files: Readonly<Record<string, string>>): string {
  const root = mkdtempSync(path.join(tmpdir(), "injeraye-layers-"));
  planted.push(root);
  for (const [file, text] of Object.entries(files)) {
    const full = path.join(root, file);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return root;
}

const rulesBroken = (files: Readonly<Record<string, string>>): RuleName[] => checkTree(plant(files), RULES).map((v) => v.rule);

describe("the layer map", () => {
  it("holds on the real tree", () => {
    const found = checkTree(SRC, realRules(SRC)).map((v) => `${v.file}:${String(v.line)} [${v.rule}] ${v.message}`);
    expect(found, "Fix the import, or move the code to the layer it belongs in.").toEqual([]);
  });

  it("accepts a clean tree", () => {
    expect(
      rulesBroken({
        "shared/i18n/index.ts": 'export { x } from "./languages";',
        "shared/i18n/languages.ts": 'import "@gutu-dagmawi/trivium-i18n"; export const x = 1;',
        "features/apply/index.ts": 'import { x } from "@/shared/i18n"; export const y = x;',
        "areas/public/index.ts": 'import { y } from "@/features/apply"; export const z = y;',
        "app/page.tsx": 'import { z } from "@/areas/public"; export default z;',
      }),
    ).toEqual([]);
  });

  it("refuses a folder that belongs to no layer", () => {
    expect(rulesBroken({ "widgets/a.ts": "export const a = 1;" })).toContain("unmapped");
  });

  it("refuses a file directly in a unit layer", () => {
    expect(rulesBroken({ "features/apply.ts": "export const a = 1;" })).toContain("loose-file");
  });

  it("refuses a unit with no front door", () => {
    expect(rulesBroken({ "features/apply/Apply.tsx": "export const a = 1;" })).toContain("missing-front-door");
  });

  it("refuses a layer importing one above it", () => {
    expect(
      rulesBroken({
        "features/apply/index.ts": "export const a = 1;",
        "ui/button/index.ts": 'import { a } from "@/features/apply"; export const b = a;',
      }),
    ).toContain("layer");
  });

  it("refuses two features importing each other's code", () => {
    expect(
      rulesBroken({
        "features/apply/index.ts": "export const a = 1;",
        "features/status/index.ts": 'import { a } from "@/features/apply"; export const b = a;',
      }),
    ).toContain("own-unit");
  });

  it("refuses an import past a unit's front door", () => {
    expect(
      rulesBroken({
        "clients/api/index.ts": 'export { a } from "./inner";',
        "clients/api/inner.ts": "export const a = 1;",
        "domain/session/index.ts": 'import { a } from "@/clients/api/inner"; export const b = a;',
      }),
    ).toContain("front-door");
  });

  it("refuses units that import each other in a circle", () => {
    expect(
      rulesBroken({
        "domain/one/index.ts": 'import { b } from "@/domain/two"; export const a = b;',
        "domain/two/index.ts": 'import { a } from "@/domain/one"; export const b = a;',
      }),
    ).toContain("cycle");
  });

  it("refuses the language engine outside its door", () => {
    expect(rulesBroken({ "features/apply/index.ts": 'import "@gutu-dagmawi/trivium-i18n";' })).toContain("engine-only");
  });

  it("refuses a package that is not a dependency", () => {
    expect(rulesBroken({ "shared/pad/index.ts": 'import pad from "left-pad"; export const p = pad;' })).toContain("bare-import");
  });

  it("refuses an import that names no file", () => {
    expect(rulesBroken({ "shared/site/index.ts": 'export { a } from "@/shared/missing";' })).toContain("unresolved");
  });
});
