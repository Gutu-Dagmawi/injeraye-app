/**
 * Reads the import graph of a `src/` tree and checks it against the layer map (`layers.ts`).
 *
 * TypeScript's own scanner finds every import, export-from, dynamic `import()` and `require()`. `@/` and relative
 * paths are resolved by hand. `boundaries.test.ts` runs this on the real tree, and on small trees it plants, so the
 * planted cases prove the very code the real check runs.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import ts from "typescript";
import { ENGINE_ONLY_PACKAGES, LAYERS, ROOT_FILES, UNIT_LAYERS, type Layer, type LayerRule } from "./layers";

export interface Rules {
  readonly layers: Readonly<Record<Layer, LayerRule>>;
  readonly rootFiles: Readonly<Record<string, Layer>>;
  readonly unitLayers: readonly Layer[];
  readonly enginePackages: Readonly<Record<string, readonly string[]>>;
  /** The packages a bare import may name: the project's dependencies and dev dependencies. */
  readonly dependencies: readonly string[];
}

export type RuleName =
  | "unmapped"
  | "loose-file"
  | "missing-front-door"
  | "unresolved"
  | "layer"
  | "own-unit"
  | "front-door"
  | "cycle"
  | "bare-import"
  | "engine-only";

export interface Violation {
  readonly rule: RuleName;
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

/** The rules of this project, with the dependencies read from `package.json` beside `src/`. */
export function realRules(src: string): Rules {
  const manifest = JSON.parse(readFileSync(path.join(src, "..", "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return {
    layers: LAYERS,
    rootFiles: ROOT_FILES,
    unitLayers: UNIT_LAYERS,
    enginePackages: ENGINE_ONLY_PACKAGES,
    dependencies: [...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.devDependencies ?? {})],
  };
}

const CODE = /\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;
const TEST = /\.test\.(?:ts|tsx)$/;
const FRONT_DOOR = /^index\.(?:ts|tsx)$/;
const RESOLVABLE = ["", ".ts", ".tsx", ".mts", ".js", ".jsx", ".mjs", ".json", ".css"];
const SKIPPED = new Set(["node_modules", ".next"]);

/** Where a file sits: its layer, its unit, and whether it is the unit's front door. */
interface Place {
  readonly layer: Layer;
  /** `<folder>/<unit>`, such as `features/sign-in`; a loose file is its own unit; the route tree is one unit. */
  readonly unit: string;
  readonly frontDoor: boolean;
}

interface Edge {
  readonly from: string;
  readonly to: string;
  readonly line: number;
  readonly specifier: string;
}

const posix = (file: string): string => file.split(path.sep).join("/");

function filesUnder(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIPPED.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) filesUnder(full, out);
    else out.push(full);
  }
  return out.sort();
}

function layerOfFolder(folder: string, rules: Rules): Layer | undefined {
  return (Object.keys(rules.layers) as Layer[]).find((layer) => rules.layers[layer].folder === folder);
}

/** A `src`-relative path's place, or nothing when no layer claims it. */
function placeOf(rel: string, rules: Rules): Place | undefined {
  const parts = rel.split("/");
  const first = parts[0] ?? "";
  if (parts.length === 1) {
    const layer = rules.rootFiles[first];
    return layer === undefined ? undefined : { layer, unit: rules.layers[layer].folder, frontDoor: true };
  }
  const layer = layerOfFolder(first, rules);
  if (layer === undefined) return undefined;
  if (rules.layers[layer].sameLayer === "whole-layer") return { layer, unit: first, frontDoor: true };
  if (parts.length === 2) return { layer, unit: rel, frontDoor: true };
  return { layer, unit: `${first}/${parts[1] ?? ""}`, frontDoor: parts.length === 3 && FRONT_DOOR.test(parts[2] ?? "") };
}

/** The file an `@/` or relative specifier names, tried with each extension and as a folder's `index`. */
function resolve(src: string, from: string, specifier: string): string | undefined {
  const base = specifier.startsWith("@/") ? path.join(src, specifier.slice(2)) : path.resolve(path.dirname(from), specifier);
  for (const extension of RESOLVABLE) {
    const candidate = base + extension;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  for (const index of ["index.ts", "index.tsx"]) {
    const candidate = path.join(base, index);
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function packageOf(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? `${parts[0] ?? ""}/${parts[1] ?? ""}` : (parts[0] ?? "");
}

const isBuiltin = (name: string): boolean => name.startsWith("node:") || builtinModules.includes(name);

function lineAt(text: string, position: number): number {
  return text.slice(0, position).split("\n").length;
}

/** Every rule of the layer map, over the tree at `src`. No violation means an empty list. */
export function checkTree(src: string, rules: Rules): Violation[] {
  const violations: Violation[] = [];
  const say = (rule: RuleName, file: string, line: number, message: string) => violations.push({ rule, file, line, message });

  // Every top-level entry belongs to a layer, and every unit has a front door.
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const layer = layerOfFolder(entry.name, rules);
      if (layer === undefined) {
        say("unmapped", entry.name, 0, `src/${entry.name} belongs to no layer. Add it to LAYERS in src/architecture/layers.ts, or move it into a layer.`);
        continue;
      }
      if (rules.layers[layer].sameLayer === "whole-layer") continue;
      for (const inner of readdirSync(path.join(src, entry.name), { withFileTypes: true })) {
        const where = `${entry.name}/${inner.name}`;
        if (inner.isDirectory()) {
          const door = ["index.ts", "index.tsx"].some((name) => existsSync(path.join(src, where, name)));
          if (!door) say("missing-front-door", where, 0, `${where} has no index.ts. A unit's front door is the only way in.`);
        } else if (rules.unitLayers.includes(layer) && CODE.test(inner.name) && !TEST.test(inner.name)) {
          say("loose-file", where, 0, `${where} sits directly in ${entry.name}/, so it belongs to no unit. Put it in a unit folder.`);
        }
      }
    } else if (!(entry.name in rules.rootFiles) && !TEST.test(entry.name)) {
      say("unmapped", entry.name, 0, `src/${entry.name} belongs to no layer. Only ${Object.keys(rules.rootFiles).join(", ")} and tests sit directly in src/.`);
    }
  }

  // Every import of every source file. Tests are tooling: they may reach anything they check.
  const edges: Edge[] = [];
  for (const file of filesUnder(src)) {
    const rel = posix(path.relative(src, file));
    if (!CODE.test(rel) || TEST.test(rel)) continue;
    const text = readFileSync(file, "utf8");
    for (const reference of ts.preProcessFile(text, true, true).importedFiles) {
      const specifier = reference.fileName;
      const line = lineAt(text, reference.pos);
      if (specifier.startsWith("@/") || specifier.startsWith(".")) {
        const target = resolve(src, file, specifier);
        if (target === undefined) say("unresolved", rel, line, `"${specifier}" names no file.`);
        else edges.push({ from: rel, to: posix(path.relative(src, target)), line, specifier });
        continue;
      }
      const name = packageOf(specifier);
      if (!isBuiltin(name) && !rules.dependencies.includes(name)) {
        say("bare-import", rel, line, `"${specifier}" is not a dependency in package.json. Ask before adding one.`);
      }
      const allowed = rules.enginePackages[name];
      if (allowed !== undefined && !allowed.some((folder) => rel.startsWith(folder))) {
        const who = allowed.length === 0 ? "nothing here" : allowed.map((folder) => `src/${folder}`).join(" and ");
        say("engine-only", rel, line, `${name} may be imported by ${who} alone. Use the door in src/shared/i18n.`);
      }
    }
  }

  // Each edge against the map.
  const unitGraph = new Map<string, Map<string, Edge>>();
  for (const edge of edges) {
    const from = placeOf(edge.from, rules);
    const to = placeOf(edge.to, rules);
    if (from === undefined || to === undefined || from.unit === to.unit) continue;
    const rule = rules.layers[from.layer];
    if (from.layer !== to.layer && !rule.mayImport.includes(to.layer)) {
      say("layer", edge.from, edge.line, `${from.layer} may not import ${to.layer} ("${edge.specifier}"). Move what you need down a layer, or compose the two one layer up.`);
      continue;
    }
    if (from.layer === to.layer && rule.sameLayer === "own-unit-only") {
      say("own-unit", edge.from, edge.line, `${from.unit} may not import ${to.unit}: two ${from.layer} never import each other. Compose them one layer up.`);
      continue;
    }
    if (!to.frontDoor) {
      say("front-door", edge.from, edge.line, `"${edge.specifier}" reaches past the front door of ${to.unit}. Import its index.ts instead.`);
    }
    const out = unitGraph.get(from.unit) ?? new Map<string, Edge>();
    if (!out.has(to.unit)) out.set(to.unit, edge);
    unitGraph.set(from.unit, out);
  }

  // No cycles between units.
  const done = new Set<string>();
  const onPath: string[] = [];
  const reported = new Set<string>();
  const visit = (unit: string): void => {
    if (done.has(unit)) return;
    const at = onPath.indexOf(unit);
    if (at >= 0) {
      const cycle = [...onPath.slice(at), unit];
      const key = [...cycle.slice(0, -1)].sort().join(">");
      if (!reported.has(key)) {
        reported.add(key);
        const first = unitGraph.get(cycle[0] ?? "")?.get(cycle[1] ?? "");
        say("cycle", first?.from ?? unit, first?.line ?? 0, `the units import each other in a circle: ${cycle.join(" -> ")}. Move the shared part down a layer.`);
      }
      return;
    }
    onPath.push(unit);
    for (const next of unitGraph.get(unit)?.keys() ?? []) visit(next);
    onPath.pop();
    done.add(unit);
  };
  for (const unit of unitGraph.keys()) visit(unit);

  return violations;
}
