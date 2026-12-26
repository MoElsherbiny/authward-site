#!/usr/bin/env node
// Enforces the 250-line limit across source files in app/, components/, lib/, and scripts/.
// Generated JSON files and browser playground bundles under lib/playground/ are excluded.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LINES = 250;
const ROOTS = ["app", "components", "lib", "scripts"];
const EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];
const IGNORED_PREFIXES = ["lib/playground/"];

function countLines(text) {
  if (text.length === 0) return 0;
  const lines = text.split(/\r?\n/);
  return lines.at(-1) === "" ? lines.length - 1 : lines.length;
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full.replaceAll("\\", "/")];
  });
}

function isChecked(path) {
  if (IGNORED_PREFIXES.some((prefix) => path.startsWith(prefix))) return false;
  return EXTENSIONS.some((ext) => path.endsWith(ext));
}

const files = ROOTS.flatMap(walk).filter(isChecked);
const oversized = files
  .map((path) => ({ path, lines: countLines(readFileSync(path, "utf8")) }))
  .filter((file) => file.lines > MAX_LINES)
  .sort((a, b) => b.lines - a.lines);

if (oversized.length > 0) {
  process.stderr.write(`Files exceeding ${MAX_LINES} lines (${oversized.length}):\n`);
  for (const file of oversized) {
    process.stderr.write(`  ${file.path}: ${file.lines} lines\n`);
  }
  process.exit(1);
}

process.stdout.write(`Line check passed: ${files.length} source files are within ${MAX_LINES} lines.\n`);
