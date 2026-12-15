/**
 * The one layer map. Every folder under `src/` belongs to exactly one layer, and this file says which layers may
 * import which. `boundaries.test.ts` enforces it, and `eslint.config.mjs` reads it so the editor shows the simple
 * rules as you type.
 *
 * Node reads this file directly (the ESLint config imports it), so it holds only plain types and data: no enums
 * and no `@/` imports.
 *
 * A new top-level folder under `src/` is born in its layer: add it here in the same change, or the boundary test
 * fails. A layer folder that holds nothing yet may stay in the map without existing on disk.
 */

export type Layer = "ui" | "shared" | "clients" | "domain" | "features" | "areas" | "routes" | "architecture";

/**
 * - `front-door`: a unit may import another unit of the same layer, through that unit's `index.ts`.
 * - `own-unit-only`: a unit never imports another unit of its layer. Two features, or two areas, that need each
 *   other are composed one layer up.
 * - `whole-layer`: the layer is one unit (the route tree), so its files import each other freely.
 */
export type SameLayer = "front-door" | "own-unit-only" | "whole-layer";

export interface LayerRule {
  /** The folder under `src/`. */
  readonly folder: string;
  /** The layers this layer may import besides itself, always through the other unit's front door. */
  readonly mayImport: readonly Layer[];
  readonly sameLayer: SameLayer;
}

/** Read it row by row: a layer's files may import the layers listed. */
export const LAYERS: Readonly<Record<Layer, LayerRule>> = {
  ui: { folder: "ui", mayImport: ["shared"], sameLayer: "front-door" },
  shared: { folder: "shared", mayImport: [], sameLayer: "front-door" },
  clients: { folder: "clients", mayImport: ["shared"], sameLayer: "front-door" },
  domain: { folder: "domain", mayImport: ["ui", "shared", "clients"], sameLayer: "front-door" },
  features: { folder: "features", mayImport: ["ui", "shared", "clients", "domain"], sameLayer: "own-unit-only" },
  areas: { folder: "areas", mayImport: ["ui", "shared", "domain", "features"], sameLayer: "own-unit-only" },
  routes: { folder: "app", mayImport: ["areas", "ui", "shared"], sameLayer: "whole-layer" },
  architecture: { folder: "architecture", mayImport: [], sameLayer: "front-door" },
};

/**
 * Files that sit directly in `src/` because Next.js wants them there. Anything else directly in `src/`, other than a
 * test, is a violation: put it in a layer.
 */
export const ROOT_FILES: Readonly<Record<string, Layer>> = {
  "proxy.ts": "routes",
};

/**
 * The layers whose code lives in units: a folder with a front door. A file directly in one of these folders belongs
 * to no unit, so it is refused. `ui`, `shared` and `architecture` may hold a file directly.
 */
export const UNIT_LAYERS: readonly Layer[] = ["clients", "domain", "features", "areas"];

/** The three entrances, one area each: anyone and jobseekers, the hiring organization's people, the Company's staff. */
export const AREAS: readonly string[] = ["public", "employer", "office"];

/**
 * Packages only some folders (under `src/`) may import. The language engine is reached through `src/shared/i18n`
 * alone, and `architecture/` runs its checks. `messageformat` is the engine's own dependency: a second
 * `new MessageFormat(...)` would skip every one of the engine's checks.
 */
export const ENGINE_ONLY_PACKAGES: Readonly<Record<string, readonly string[]>> = {
  "@gutu-dagmawi/trivium-i18n": ["shared/i18n/", "architecture/"],
  messageformat: [],
};
