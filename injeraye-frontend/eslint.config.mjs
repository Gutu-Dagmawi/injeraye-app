import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";
// Node 24 reads TypeScript directly, so the editor's import rules come from the same map the boundary test
// enforces: there is no second list to keep in step.
import { ENGINE_ONLY_PACKAGES, LAYERS } from "./src/architecture/layers.ts";

/**
 * Lint is ESLint only, with no Prettier. Three layers of strictness:
 *  - eslint-config-next: React, hooks (the compiler's rules included), and Next.
 *  - typescript-eslint strictTypeChecked, with type information from the project service.
 *  - jsx-a11y strict, so every control is reachable and named.
 * There is no suppression list: `eslint-suppressions.json` holds at zero, and a disable directive that suppresses
 * nothing is itself an error.
 */

/** The engine's packages a file in `folder` (under `src/`, with its trailing slash) may not import. */
function enginePatterns(folder) {
  return Object.entries(ENGINE_ONLY_PACKAGES)
    .filter(([, folders]) => !folders.some((allowed) => folder.startsWith(allowed)))
    .map(([name]) => ({
      group: [name, `${name}/**`],
      message: `${name} is reached only through src/shared/i18n (src/architecture/layers.ts).`,
    }));
}

/**
 * The simplest layer rules, so the editor underlines them as you type. `boundaries.test.ts` is the authority and
 * also checks front doors, cycles and units.
 */
function layerRules() {
  const configs = [];
  for (const [layer, rule] of Object.entries(LAYERS)) {
    const forbidden = Object.entries(LAYERS)
      .filter(([other]) => other !== layer && !rule.mayImport.includes(other))
      .map(([, otherRule]) => otherRule.folder);
    const patterns = forbidden.map((folder) => ({
      group: [`@/${folder}`, `@/${folder}/**`],
      message: `${layer} may not import ${folder} (src/architecture/layers.ts). Move what you need down a layer, or compose the two one layer up.`,
    }));
    const entry = (files, ignores, folder) => ({
      files,
      ignores: ["**/*.test.ts", "**/*.test.tsx", ...ignores],
      rules: { "no-restricted-imports": ["error", { patterns: [...patterns, ...enginePatterns(folder)] }] },
    });
    configs.push(entry([`src/${rule.folder}/**/*.{ts,tsx}`], layer === "shared" ? ["src/shared/i18n/**"] : [], `${rule.folder}/`));
    if (layer === "shared") configs.push(entry(["src/shared/i18n/**/*.{ts,tsx}"], [], "shared/i18n/"));
  }
  return configs;
}

/** Ways to print a date or a number outside the language engine, which writes both calendars and both clocks. */
const OUTSIDE_THE_ENGINE = [
  { property: "toLocaleString", message: "Format through the language engine: formats(language) or a message." },
  { property: "toLocaleDateString", message: "Format a day through the language engine, which writes the Ethiopian calendar too." },
  { property: "toLocaleTimeString", message: "Format a time through the language engine, which writes the Ethiopian clock too." },
];

export default defineConfig([
  ...nextVitals,
  ...tseslint.configs.strictTypeChecked,
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ["**/*.mjs"],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: { ...jsxA11y.flatConfigs.strict.rules },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.test.ts", "**/*.test.tsx"],
    rules: {
      "no-console": "error",
      "no-restricted-globals": ["error", { name: "Intl", message: "Dates and numbers are formatted by the language engine alone." }],
      "no-restricted-properties": ["error", ...OUTSIDE_THE_ENGINE],
    },
  },
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  ...layerRules(),
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);
