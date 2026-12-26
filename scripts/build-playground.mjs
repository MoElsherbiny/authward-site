#!/usr/bin/env node
// Builds lib/playground/authward.js, the browser copy of the library that runs the /demo page.
// Usage: node scripts/build-playground.mjs [path to an Authward checkout, built with `pnpm build`]
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const repo = resolve(process.argv[2] ?? "../Authward");
const plugins = join(repo, "packages", "plugins");
const entry = join(plugins, "playground-entry.tmp.mjs");
const out = resolve("lib", "playground", "authward.js");

function findEsbuildScript() {
  const direct = [
    join(repo, "node_modules", "esbuild", "bin", "esbuild"),
    resolve("node_modules", "esbuild", "bin", "esbuild"),
  ];
  for (const candidate of direct) {
    if (existsSync(candidate)) return candidate;
  }
  const pnpmDir = join(repo, "node_modules", ".pnpm");
  if (existsSync(pnpmDir)) {
    const dirs = readdirSync(pnpmDir).filter((name) => name.startsWith("esbuild@")).sort().reverse();
    for (const dir of dirs) {
      const candidate = join(pnpmDir, dir, "node_modules", "esbuild", "bin", "esbuild");
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function runEsbuild(args) {
  const script = findEsbuildScript();
  if (script) {
    // Invoke esbuild's JS wrapper via node directly so Windows never spawns `.cmd` shims.
    execFileSync(process.execPath, [script, ...args], { cwd: plugins, stdio: "inherit" });
    return;
  }
  const binName = process.platform === "win32" ? "esbuild.cmd" : "esbuild";
  const bin = join(repo, "node_modules", ".bin", binName);
  if (process.platform === "win32") {
    execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", bin, ...args], { cwd: plugins, stdio: "inherit" });
  } else {
    execFileSync(bin, args, { cwd: plugins, stdio: "inherit" });
  }
}

writeFileSync(
  entry,
  [
    "export { createAuth } from '@authward/core'",
    "export { memoryAdapter } from '../memory/dist/index.js'",
    "export { riskChecks } from './dist/risk-checks/index.js'",
    "export { trustedDevices } from './dist/trusted-devices/index.js'",
    "export { twoFactor } from './dist/two-factor/index.js'",
  ].join("\n"),
);

try {
  const args = [entry, "--bundle", "--format=esm", "--platform=browser", "--minify", "--legal-comments=eof", `--outfile=${out}`];
  runEsbuild(args);
} finally {
  rmSync(entry, { force: true });
}

let commit = "local";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: repo, stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || "local";
} catch {
  // Repo checkout may not include `.git` metadata.
}

const header = `/* Authward core, memory adapter and plugins, bundled for the browser from commit ${commit} by scripts/build-playground.mjs. MIT licensed. */\n`;
writeFileSync(out, header + readFileSync(out, "utf8"));
process.stdout.write(`Wrote ${out} from Authward ${commit}.\n`);
