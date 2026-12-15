import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { catalogProblems, type BundleCatalogs } from "@gutu-dagmawi/trivium-i18n/checks";
import { filesUnder, rel, SRC } from "./architecture/sourceTree";

/**
 * Two languages from the first screen. Every catalog has its Amharic twin, and every rule of the language engine
 * holds on it: every id in both, the same variables, parseable MessageFormat 2.0, a description on every English
 * message, Amharic written in Ethiopic letters, and a fingerprint of the English it was translated from. The rules
 * are the engine's (`catalogProblems`); we keep no copy. A draft is allowed here; a release asks for reviewed
 * Amharic (`trivium-i18n check src --policy am=reviewed`).
 */

const SOURCE = "en";
const TRANSLATIONS = ["am"] as const;

type Catalog = BundleCatalogs["source"];
const read = (file: string): Catalog => JSON.parse(readFileSync(file, "utf8")) as Catalog;

/** Where a catalog may live: `messages/` directly beside a unit, or `app/messages/` for the route files. */
function locationProblem(file: string): string | undefined {
  const folder = rel(path.dirname(file)).split("/");
  const beside = (folder.length === 3 && folder[2] === "messages") || (folder.length === 2 && folder[0] === "app" && folder[1] === "messages");
  return beside ? undefined : `${rel(file)} :: a catalog lives only in messages/ directly beside a unit, or in app/messages/.`;
}

/** Every problem with the catalogs beside one source catalog. */
function bundleProblems(sourceFile: string, readCatalog: (file: string) => Catalog | undefined): string[] {
  const folder = path.dirname(sourceFile);
  const translations: Record<string, Catalog> = {};
  const missing: string[] = [];
  for (const language of TRANSLATIONS) {
    const catalog = readCatalog(path.join(folder, `${language}.json`));
    if (catalog === undefined) missing.push(`${rel(folder)} :: has no ${language}.json. Every message is written in both languages.`);
    else translations[language] = catalog;
  }
  const source = readCatalog(sourceFile) ?? {};
  return [...missing, ...catalogProblems(rel(folder), { source, translations })];
}

const fromDisk = (file: string): Catalog | undefined => (existsSync(file) ? read(file) : undefined);

describe("message catalogs", () => {
  const sources = filesUnder(SRC, (name) => name === `${SOURCE}.json`).filter((file) => path.basename(path.dirname(file)) === "messages");

  it("finds the catalogs", () => {
    expect(sources.length).toBeGreaterThan(0);
  });

  it("keeps every catalog beside its unit", () => {
    const found = filesUnder(SRC, (name) => name.endsWith(".json"))
      .filter((file) => path.basename(path.dirname(file)) === "messages")
      .flatMap((file) => locationProblem(file) ?? []);
    expect(found).toEqual([]);
  });

  it("holds every rule of the engine, in both languages", () => {
    expect(sources.flatMap((file) => bundleProblems(file, fromDisk))).toEqual([]);
  });

  it("refuses a missing Amharic catalog and a missing Amharic message", () => {
    const en: Catalog = { "demo.title": { message: "Hello", description: "A planted heading, for this test alone." } };
    const noAm = bundleProblems(path.join(SRC, "areas/demo/messages/en.json"), (file) => (file.endsWith("en.json") ? en : undefined));
    expect(noAm.join("\n")).toContain("has no am.json");
    const emptyAm = bundleProblems(path.join(SRC, "areas/demo/messages/en.json"), (file) => (file.endsWith("en.json") ? en : {}));
    expect(emptyAm.join("\n")).toContain("has no am message");
  });
});
