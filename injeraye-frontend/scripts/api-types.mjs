/**
 * The API's TypeScript types, generated from the contracts the backend writes.
 *
 *   node scripts/api-types.mjs write   regenerate src/clients/api/<entrance>.ts from ../contracts/<entrance>.json
 *   node scripts/api-types.mjs check   fail when a committed file differs from what its contract makes
 *
 * Optional third and fourth arguments name another contracts folder and output folder (the script's own test).
 * Each contract is one entrance of the backend (office, employer, public, ...). A generated file is never edited by
 * hand: change the backend, let it write the contract, then run `pnpm api:types`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const [mode = "check", contractsArg, outArg] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, "..");
const contracts = path.resolve(root, contractsArg ?? "../contracts");
const out = path.resolve(root, outArg ?? "src/clients/api");

if (mode !== "write" && mode !== "check") {
  console.error(`Unknown mode "${mode}". Use write or check.`);
  process.exit(2);
}

const files = existsSync(contracts) ? readdirSync(contracts).filter((name) => name.endsWith(".json")).sort() : [];
if (files.length === 0) {
  console.log(`No contract in ${path.relative(root, contracts)} yet: nothing to ${mode}.`);
  process.exit(0);
}

const header = (name) =>
  `/**\n * Generated from contracts/${name} by \`pnpm api:types\`. Do not edit: change the backend, then regenerate.\n */\n\n`;

let stale = 0;
for (const name of files) {
  const ast = await openapiTS(pathToFileURL(path.join(contracts, name)));
  const text = header(name) + astToString(ast);
  const target = path.join(out, name.replace(/\.json$/, ".ts"));
  if (mode === "write") {
    mkdirSync(out, { recursive: true });
    writeFileSync(target, text);
    console.log(`wrote ${path.relative(root, target)}`);
  } else if (!existsSync(target) || readFileSync(target, "utf8") !== text) {
    console.error(`${path.relative(root, target)} is not what contracts/${name} makes. Run pnpm api:types and commit the result.`);
    stale += 1;
  }
}
if (mode === "check") {
  if (stale > 0) process.exit(1);
  console.log(`${String(files.length)} contracts, every generated file up to date.`);
}
