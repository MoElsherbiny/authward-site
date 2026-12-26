#!/usr/bin/env node
// Copies the API reference that the Authward repo generates (docs/reference/reference.json)
// into lib/docs/reference-data.json, keeping only what the docs pages show.
// Usage: node scripts/sync-reference.mjs ../Authward/docs/reference/reference.json
import { readFileSync, writeFileSync } from "node:fs";

const source = process.argv[2];
if (!source) {
  process.stderr.write("Pass the path to reference.json from the Authward repo.\n");
  process.exit(1);
}

// `{@link name}` and `{@link name | text}` become `name` or the text.
function clean(text) {
  return (text ?? "").replace(/\{@link(?:code|plain)?\s+([^}\s|]+)(?:\s*\|\s*([^}]+?)|\s+([^}]+?))?\s*\}/g, (_, name, a, b) =>
    a || b ? (a ?? b).trim() : `\`${name}\``,
  );
}

// Endpoint docs often open with the route itself, which the table already shows.
function endpointText(text) {
  const rest = clean(text).replace(/^`[^`]+`: /, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

const data = JSON.parse(readFileSync(source, "utf8"));
const out = {
  endpoints: data.endpoints.map((e) => ({ method: e.method, path: e.path, pkg: e.pkg, key: e.key, serverOnly: Boolean(e.serverOnly), doc: endpointText(e.doc) })),
  events: data.events.map((e) => ({ type: e.type, pkg: e.pkg, description: clean(e.description) })),
  codes: data.codes.map((c) => ({ code: c.code, status: c.status, pkg: c.pkg, message: clean(c.message ?? c.doc) })),
  options: data.options.map((t) => ({
    name: t.name,
    importPath: t.importPath,
    doc: clean(t.doc),
    properties: t.properties.map((p) => ({ name: p.name, type: p.type, optional: p.optional, default: p.default ?? "", doc: clean(p.doc) })),
  })),
  api: data.api.map((m) => ({
    pkg: m.pkg,
    importPath: m.importPath,
    exports: m.exports.map((e) => ({ name: e.name, kind: e.kind, doc: clean(e.doc), from: e.from ?? "" })),
  })),
};
writeFileSync(new URL("../lib/docs/reference-data.json", import.meta.url), `${JSON.stringify(out)}\n`);
process.stdout.write(`Wrote ${out.api.length} entry points, ${out.endpoints.length} endpoints, ${out.events.length} events, ${out.codes.length} codes.\n`);
