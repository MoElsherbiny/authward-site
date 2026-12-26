import type { DocPage } from "../types";

const bun = `import { auth } from "./auth";

Bun.serve({
  port: 3000,
  fetch: (request) =>
    new URL(request.url).pathname.startsWith("/api/auth/")
      ? auth.handler(request)
      : new Response("Not found", { status: 404 }),
});`;

const deno = `import { createAuth } from "npm:@authward/core";
import { kyselyAdapter } from "npm:@authward/kysely";
import { Kysely, PostgresDialect } from "npm:kysely";
import pg from "npm:pg";

const pool = new pg.Pool({ connectionString: Deno.env.get("DATABASE_URL") });
const db = new Kysely({ dialect: new PostgresDialect({ pool }) });

export const auth = createAuth({
  secret: Deno.env.get("AUTH_SECRET"),
  baseURL: "https://example.com",
  database: kyselyAdapter(db, { type: "postgres" }),
});

Deno.serve((request) =>
  new URL(request.url).pathname.startsWith("/api/auth/")
    ? auth.handler(request)
    : new Response("Not found", { status: 404 }),
);`;

const vercel = `// api/auth/[...all].ts
import { auth } from "../../lib/auth";

export default { fetch: auth.handler };`;

const netlify = `// netlify/functions/auth.ts, or netlify/edge-functions/auth.ts
import type { Config } from "@netlify/functions";
import { auth } from "../../lib/auth";

export default auth.handler;
export const config: Config = { path: "/api/auth/*" };`;

export const runtimes: DocPage = {
  slug: "integrations/runtimes",
  title: "Bun, Deno and edge",
  description: "One web-standard handler that runs on Node, Bun, Deno, Vercel, Netlify and Cloudflare.",
  blocks: [
    { type: "p", text: "The core, the client and the plugins use only web-standard APIs: `Request`, `Response`, `fetch`, Web Crypto and `URL`. `auth.handler` runs anywhere a `(request: Request) => Promise<Response>` function does, and CI checks those packages for Node-only code." },
    { type: "p", text: "`auth` is the instance you export from your own file. [Installation](/docs/installation) shows how to make it." },
    { type: "h2", text: "Bun" },
    { type: "code", lang: "ts", filename: "server.ts", code: bun },
    { type: "p", text: "Bun's built-in SQLite works with the Kysely or Drizzle adapter. Hono and Elysia work on Bun too." },
    { type: "h2", text: "Deno" },
    { type: "code", lang: "ts", filename: "server.ts", code: deno },
    { type: "code", lang: "bash", code: "deno run --allow-net --allow-env server.ts" },
    { type: "p", text: "Grant only the permissions the server needs. Add `--allow-read` and `--allow-write` only when your database keeps local files." },
    { type: "h2", text: "Vercel" },
    { type: "p", text: "With Next.js, SvelteKit, Nuxt, Astro and the other frameworks, use their integrations as usual. For a plain function:" },
    { type: "code", lang: "ts", code: vercel },
    { type: "h2", text: "Netlify" },
    { type: "code", lang: "ts", code: netlify },
    { type: "p", text: "Netlify Edge Functions run on Deno, so the same handler works there." },
    { type: "h2", text: "What changes by platform" },
    {
      type: "list",
      items: [
        "Client IP: rate limits need it. Set `advanced.ipAddressHeaders` to the header your platform sets, such as `cf-connecting-ip` on Cloudflare or `x-nf-client-connection-ip` on Netlify. Never trust a header that clients can set. `Bun.serve` and `Deno.serve` don't pass the visitor's address on, so without a proxy header, call `setConnectionAddress(request, address)` from `@authward/core` before `auth.handler`.",
        "Secrets: read `AUTH_SECRET` from the platform's secret store. Never ship it in client code.",
        "Password hashing: the built-in scrypt hasher uses the native one on Node.js 22.3 or later, Bun, Deno, and Workers with `nodejs_compat`. Elsewhere it runs in TypeScript, several times slower. It is heavy by design, so check your platform's CPU limit.",
      ],
    },
  ],
};

const yes = "Yes";
const nodeCompat = "With Node compatibility";

export const compatibility: DocPage = {
  slug: "integrations/compatibility",
  title: "Compatibility",
  description: "Which packages run on which runtimes and frameworks.",
  blocks: [
    { type: "p", text: "Find your runtime and framework here before you install. Every server package works on Node.js 22.18 or later. Most of them use only web-standard APIs, so they also run on Bun, Deno, Cloudflare Workers, Vercel and Netlify." },
    {
      type: "table",
      head: ["Package", "Node", "Bun", "Deno", "Workers and edge"],
      rows: [
        ["`core`, `client`, `plugins`, `passkey`, `jwt`", yes, yes, yes, yes],
        ["`dashboard`, `devtools`, `email-templates`, `migrate`, `stripe`, `test-utils`, `ui-core`", yes, yes, yes, yes],
        ["`memory`, `kysely`, `drizzle`", yes, yes, yes, yes],
        ["`prisma`, `mongodb`", yes, yes, nodeCompat, "Where the database driver runs"],
        ["`next`, `sveltekit`, `nuxt`, `astro`, `react-router`, `tanstack-start`, `solid-start`, `qwik`", yes, yes, yes, yes],
        ["`hono`, `elysia`, `workers`", yes, yes, yes, yes],
        ["`node` (Express 4 and 5), `fastify`, `koa`, `nestjs`, `adonisjs`", yes, yes, nodeCompat, "No"],
        ["`saml`", yes, yes, nodeCompat, "No"],
        ["`react-ui`, `vue-ui`, `svelte-ui`, `solid-ui`, `angular-ui`, `angular`", yes, yes, yes, "Browser"],
        ["`expo`, `native-ui`", "Server part", "Server part", "Server part", "Server part"],
        ["`desktop`", "Electron", "No", "No", "Tauri web view"],
        ["`cli`", yes, yes, nodeCompat, "No"],
      ],
    },
    { type: "p", text: "`@authward/email-templates` is runtime-neutral; only its optional `nodemailerSender` uses Node.js. `@authward/ui-core` and `@authward/devtools/panel` also run in browsers." },
    { type: "h2", text: "Framework versions" },
    {
      type: "table",
      head: ["Framework", "Supported"],
      rows: [
        ["Next.js", "App Router: route handlers, server components, server actions and the proxy"],
        ["SvelteKit", "2 and 3"],
        ["Nuxt and Nitro", "h3 1.13 to 2, so Nuxt 3, 4 and 5"],
        ["Astro", "5 to 7"],
        ["React Router", "7.9 to 8"],
        ["TanStack Start", "1.133.31 or newer"],
        ["SolidStart", "2"],
        ["Qwik City", "1.13 or newer"],
        ["Express", "4 and 5"],
        ["Fastify", "5"],
        ["NestJS", "11 and 12"],
        ["Hono", "4 and 5"],
        ["Koa", "2 and 3"],
        ["Elysia", "1.4.24 or newer"],
        ["AdonisJS", "6.2 and 7"],
        ["React", "18 and 19"],
        ["Vue", "3.4 for the client, 3.5 for the screens"],
        ["Solid", "1.8 to 2 for the client, 2 for the screens"],
        ["Svelte", "5.46 or newer for the screens"],
        ["Angular", "20 to 22, and 21 or 22 for the screens"],
        ["React Native", "0.79 to 0.89 with React 19, for the screens"],
        ["Expo", "With `expo-secure-store` and `expo-web-browser`"],
        ["Electron and Tauri", "Electron's `safeStorage`, Tauri 2 plugins"],
      ],
    },
    { type: "h2", text: "Database, billing and test packages" },
    {
      type: "table",
      head: ["Package", "Peer dependency", "Supported"],
      rows: [
        ["`@authward/drizzle`", "`drizzle-orm`", "0.40 to 0.45"],
        ["`@authward/kysely`, `@authward/workers`", "`kysely`", "0.28 and 0.29"],
        ["`@authward/prisma`", "`@prisma/client` (optional)", "6.2 to 7"],
        ["`@authward/mongodb`", "`mongodb`", "6 and 7"],
        ["`@authward/stripe`", "`stripe` (optional)", "17 to 23"],
        ["`@authward/test-utils`", "`vitest` (optional)", "4.1 to 5"],
      ],
    },
    { type: "h2", text: "What is tested" },
    { type: "p", text: "The whole test suite runs on Node.js 22, 24 and 26. Bun and Deno run one full flow: migration, sign-up, session, sign-out and sign-in. The Workers packages run inside `workerd`, the open-source runtime behind Workers. Not tested automatically: plugins and framework packages on Bun and Deno, a deployed Worker, and Vercel, Netlify and Deno Deploy themselves." },
    { type: "callout", tone: "note", text: "Something missing? Any framework that can pass a web `Request` to `auth.handler` and return its `Response` works without an integration package. See [Other frameworks](/docs/integrations/other-frameworks)." },
  ],
};
