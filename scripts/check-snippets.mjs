// Checks every code sample in the built docs and landing code snippets
// against the real packages, and verifies no legacy Auth-Guard branding or URLs leak into `out/`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const data = JSON.parse(readFileSync("lib/docs/reference-data.json", "utf8"));
const text = readFileSync("out/llms-full.txt", "utf8");

/** Exported names for each import path. One package can list several entry points. */
const exportsByPath = new Map();
for (const entry of data.api) {
  const names = exportsByPath.get(entry.importPath) ?? new Set();
  for (const item of entry.exports) names.add(item.name);
  exportsByPath.set(entry.importPath, names);
}
const apiKeys = new Set(data.endpoints.flatMap((e) => (e.key ? [e.key] : [])));

const blocks = [...text.matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map((m) => m[1]);
const importRe = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["'](@authward\/[^"']+)["']/g;
const apiRe = /\bauth\.api\.([A-Za-z]\w*)\s*\(/g;
const legacyRe = /Auth-Guard|auth-guard\.buildwithsherbo\.com|auth-guard-site|\.\.\/Auth-Guard/i;

function importedNames(list) {
  return list
    .replaceAll("\\n", "\n")
    .split(",")
    .map((part) => part.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim())
    .filter(Boolean);
}

function checkImports(code, problems, source = "") {
  const prefix = source ? `${source}: ` : "";
  for (const [, list, path] of code.matchAll(importRe)) {
    const names = exportsByPath.get(path);
    if (!names) {
      problems.add(`${prefix}No entry point ${path}`);
      continue;
    }
    for (const name of importedNames(list)) {
      if (!names.has(name)) problems.add(`${prefix}${path} has no export ${name}`);
    }
  }
}

function checkApiCalls(sourceText, defined, problems, source = "") {
  const prefix = source ? `${source}: ` : "";
  for (const [, name] of sourceText.matchAll(apiRe)) {
    if (!apiKeys.has(name) && !defined.has(name)) problems.add(`${prefix}auth.api has no ${name}`);
  }
}

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(path);
    return [path];
  });
}

const problems = new Set();
for (const code of blocks) checkImports(code, problems);
// Calls in prose code spans count too. Endpoints a guide defines itself are fine.
const defined = new Set([...text.matchAll(/const\s+(\w+)\s*=\s*createEndpoint\(/g)].map((m) => m[1]));
checkApiCalls(text, defined, problems);

// Also verify landing page shared snippets.
for (const file of ["lib/content/code.ts"]) {
  if (!existsSync(file)) continue;
  const source = readFileSync(file, "utf8");
  checkImports(source, problems, file);
  checkApiCalls(source, defined, problems, file);
}

// Fail if any legacy Auth-Guard branding or URL appears in rendered docs or HTML pages.
const renderedFiles = [
  ...["out/llms.txt", "out/llms-full.txt"].filter(existsSync),
  ...walkFiles("out").filter((file) => file.endsWith(".html")),
];
for (const file of renderedFiles) {
  const content = readFileSync(file, "utf8");
  const match = legacyRe.exec(content);
  if (match) {
    problems.add(`Legacy string "${match[0]}" found in ${relative(process.cwd(), file).replaceAll("\\", "/")}`);
  }
}

if (problems.size > 0) {
  console.error(`Snippet or branding checks failed (${problems.size}):`);
  for (const p of [...problems].sort()) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Code samples match the packages in ${blocks.length} blocks and ${renderedFiles.length} rendered files are clean.`);
