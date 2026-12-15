/**
 * Small helpers the convention tests share for reading `src/`. They live with the architecture tooling, which
 * imports nothing from the app and may be used by every test.
 */
import { readdirSync } from "node:fs";
import path from "node:path";

export const SRC = path.resolve(import.meta.dirname, "..");

/** Every file under `dir` whose name `wanted` accepts, in a stable order. */
export function filesUnder(dir: string, wanted: (name: string) => boolean, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) filesUnder(full, wanted, out);
    else if (wanted(entry.name)) out.push(full);
  }
  return out.sort();
}

export const isTest = (name: string): boolean => /\.test\.tsx?$/.test(name);
export const isSource = (name: string): boolean => /\.tsx?$/.test(name) && !name.endsWith(".d.ts") && !isTest(name);
export const isCss = (name: string): boolean => name.endsWith(".css");

/** A `src`-relative path with forward slashes, for stable messages. */
export const rel = (file: string): string => path.relative(SRC, file).split(path.sep).join("/");
