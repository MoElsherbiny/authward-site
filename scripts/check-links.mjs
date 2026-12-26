#!/usr/bin/env node
// Checks every same-site link and anchor in the static export (`out`) after `next build`.
// Usage: node scripts/check-links.mjs [outDir]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] ?? "out";

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

// "/docs/x" can be out/docs/x.html, out/docs/x/index.html or a file such as /icon.svg.
function fileFor(pathname) {
  const clean = decodeURIComponent(pathname).replace(/\/$/, "");
  const candidates = [join(root, `${clean}.html`), join(root, clean, "index.html"), join(root, clean)];
  return candidates.find((p) => existsSync(p) && statSync(p).isFile());
}

const ids = new Map();
function idsOf(file) {
  if (!ids.has(file)) ids.set(file, new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
}

const problems = [];
const files = htmlFiles(root);
for (const file of files) {
  const html = readFileSync(file, "utf8");
  for (const [, href] of html.matchAll(/<a\s[^>]*href="(\/[^"]*|#[^"]*)"/g)) {
    if (href.startsWith("//")) continue;
    const [path, hash] = href.split("#");
    const target = path ? fileFor(path.split("?")[0]) : file;
    if (!target) problems.push(`${relative(root, file)}: ${href} (no such page)`);
    else if (hash && target.endsWith(".html") && !idsOf(target).has(hash)) problems.push(`${relative(root, file)}: ${href} (no such anchor)`);
  }
}

const unique = [...new Set(problems)];
if (unique.length > 0) {
  process.stderr.write(`${unique.join("\n")}\n${unique.length} broken links.\n`);
  process.exit(1);
}
process.stdout.write(`Links are fine in ${files.length} pages.\n`);
