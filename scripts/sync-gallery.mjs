#!/usr/bin/env node
// Copies the React UI gallery snapshots and shared stylesheet from an Authward checkout
// into lib/gallery/screens.json.
// Usage: node scripts/sync-gallery.mjs [path to an Authward checkout]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const MODES = ["light", "dark", "rtl"];
const GROUPS = new Set(["Sign in", "Account", "Organizations"]);
const ID = /^[a-z][a-z-]{0,40}$/;
const UNSAFE = /<script|<iframe|<object|<embed|javascript:|\son[a-z]+=/i;

function fail(message) {
  process.stderr.write(`Gallery sync failed: ${message}\n`);
  process.exit(1);
}

function checkEntry(entry) {
  const { id, title, group, code } = entry ?? {};
  if (typeof id !== "string" || !ID.test(id)) fail(`bad screen id ${JSON.stringify(id)}`);
  if (typeof title !== "string" || title.length === 0 || title.length > 60) fail(`bad title for ${id}`);
  if (!GROUPS.has(group)) fail(`unknown group for ${id}`);
  if (typeof code !== "string" || code.length === 0 || code.length > 400) fail(`bad code for ${id}`);
  return { id, title, group, code };
}

function checkMarkup(id, mode, html) {
  if (UNSAFE.test(html)) fail(`${id} (${mode}) holds script or an event handler`);
  if (!html.startsWith('<div class="ag-root"')) fail(`${id} (${mode}) is not a screen`);
  return html.trim();
}

async function loadStyles(repo) {
  const cssFile = join(repo, "packages", "ui-core", "dist", "styles.css");
  if (existsSync(cssFile)) return readFileSync(cssFile, "utf8").trim();

  const distEntry = join(repo, "packages", "ui-core", "dist", "index.js");
  if (existsSync(distEntry)) {
    const mod = await import(pathToFileURL(distEntry).href);
    if (typeof mod.authwardStyles === "string" && mod.authwardStyles.trim()) {
      return mod.authwardStyles.trim();
    }
  }

  const existing = resolve("lib", "gallery", "screens.json");
  if (existsSync(existing)) {
    const current = JSON.parse(readFileSync(existing, "utf8"));
    if (typeof current.styles === "string" && current.styles.trim()) {
      process.stderr.write("Note: @authward/ui-core is not built; reusing existing styles from lib/gallery/screens.json.\n");
      return current.styles.trim();
    }
  }
  fail("could not load @authward/ui-core styles; run `pnpm --filter @authward/ui-core build` in Authward first");
}

const repo = resolve(process.argv[2] ?? "../Authward");
const dir = join(repo, "packages", "react-ui", "test", "__gallery__");
const manifestPath = join(dir, "manifest.json");
if (!existsSync(manifestPath)) {
  fail(`missing ${manifestPath}. Pass the path to an Authward checkout.`);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest) || manifest.length === 0) fail("the manifest is empty");

const styles = await loadStyles(repo);
const screens = manifest.map((raw) => {
  const entry = checkEntry(raw);
  const html = {};
  for (const mode of MODES) {
    const file = join(dir, `${entry.id}.${mode}.html`);
    if (!existsSync(file)) fail(`missing snapshot ${file}`);
    html[mode] = checkMarkup(entry.id, mode, readFileSync(file, "utf8"));
  }
  return { ...entry, html };
});

const out = resolve("lib", "gallery", "screens.json");
writeFileSync(out, `${JSON.stringify({ styles, screens })}\n`);
process.stdout.write(`Wrote ${screens.length} gallery screens to ${out}.\n`);
