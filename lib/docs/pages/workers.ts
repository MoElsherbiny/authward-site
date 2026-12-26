import type { DocPage } from "../types";
import { installTabs } from "../helpers";

const workerFile = `import { createAuth } from "@authward/core";
import {
  CLOUDFLARE_IP_HEADERS,
  d1Adapter,
  durableObjectRateLimit,
  durableObjectStorage,
  workersAuth,
} from "@authward/workers";
import { Hono } from "hono";

export { AuthwardStore } from "@authward/workers";

const getAuth = workersAuth((env: Env) =>
  createAuth({
    secret: env.AUTH_SECRET,
    baseURL: env.AUTH_URL,
    database: d1Adapter(env.DB),
    secondaryStorage: durableObjectStorage(env.AUTH_STORE),
    rateLimit: { store: durableObjectRateLimit(env.AUTH_STORE) },
    advanced: { ipAddressHeaders: CLOUDFLARE_IP_HEADERS },
    emailAndPassword: { enabled: true },
  }),
);

const app = new Hono<{ Bindings: Env }>();
app.all("/api/auth/*", (c) => getAuth(c.env).handler(c.req.raw));

export default app;`;

const wranglerFile = `{
  "name": "my-app",
  "main": "src/index.ts",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "d1_databases": [{ "binding": "DB", "database_name": "auth", "database_id": "<your-id>" }],
  "durable_objects": {
    "bindings": [{ "name": "AUTH_STORE", "class_name": "AuthwardStore" }]
  },
  "migrations": [{ "tag": "v1", "new_sqlite_classes": ["AuthwardStore"] }]
}`;

export const workers: DocPage = {
  slug: "integrations/cloudflare-workers",
  title: "Cloudflare Workers",
  description: "Run Authward on Workers with D1, and keep sessions and rate limits in Durable Objects.",
  blocks: [
    { type: "p", text: "Authward uses only Web APIs, so it runs on Workers as it is. `@authward/workers` connects it to Cloudflare's storage: D1 for users and accounts, and a Durable Object for sessions and rate limits that hold across every location." },
    installTabs("@authward/core @authward/workers @authward/kysely kysely hono"),
    {
      type: "tabs",
      tabs: [
        { label: "Worker", lang: "ts", filename: "src/index.ts", code: workerFile },
        { label: "Wrangler", lang: "json", filename: "wrangler.jsonc", code: wranglerFile },
      ],
    },
    { type: "p", text: "Bindings arrive with each request, so `workersAuth` builds Authward once per `env` and reuses it while the isolate lives. Export `AuthwardStore` from your Worker so Wrangler can bind it. `Env` is the type of your bindings, which `npx wrangler types` writes from the Wrangler file. The `nodejs_compat` flag turns on native password hashing, which is several times faster." },
    { type: "p", text: "For a new project, `npx @authward/cli init --framework cloudflare` writes a similar setup. It keeps sessions and rate limits in the database instead of a Durable Object." },
    { type: "h2", text: "Secrets and tables" },
    { type: "code", lang: "bash", code: "npx wrangler secret put AUTH_SECRET\nnpx @authward/cli generate --adapter sql --provider sqlite --output migrations/0001_auth.sql\nnpx wrangler d1 migrations apply auth --local    # the database of wrangler dev\nnpx wrangler d1 migrations apply auth --remote   # the live one" },
    { type: "p", text: "Locally, keep `AUTH_SECRET` and `AUTH_URL=http://localhost:8787` in `.dev.vars`, out of git. For the live Worker, set `AUTH_URL` to your public address. For the CLI to read your plugins and fields, export the options you pass to `createAuth` as `authOptions`, without `database`. After you add a plugin, run `generate` again with `--diff` and the next file name, such as `0002_auth.sql`." },
    { type: "h2", text: "What the package gives you" },
    {
      type: "table",
      head: ["Export", "What it does"],
      rows: [
        ["`d1Adapter(env.DB)`", "The database adapter for D1. Every value is a bound parameter."],
        ["`durableObjectStorage(env.AUTH_STORE)`", "Sessions in Durable Objects. A sign-out takes effect everywhere at once."],
        ["`durableObjectRateLimit(env.AUTH_STORE)`", "Rate-limit counters in Durable Objects, one atomic step per request."],
        ["`kvStorage(env.KV)`", "Sessions in Workers KV, for cheaper reads at the edge."],
        ["`AuthwardStore`", "The Durable Object class behind both. Export it from your Worker."],
        ["`workersAuth(create)`", "Builds Authward once per `env`."],
        ["`CLOUDFLARE_IP_HEADERS`", "`[\"cf-connecting-ip\"]`, where Cloudflare puts the visitor's IP."],
        ["`D1Dialect`", "A Kysely dialect for D1, if you use Kysely yourself."],
      ],
    },
    { type: "h2", text: "KV or a Durable Object?" },
    {
      type: "list",
      items: [
        "Durable Objects are the safer default. A revoked session stops working at once, and every request counts toward the same limit wherever it lands.",
        "KV can take up to 60 seconds to show a change in other locations, so a signed-out session can still work there for that long. Expiries under 60 seconds are raised to 60. KV can't count, so with `kvStorage` rate limits are kept in the database, or in a Durable Object with `durableObjectRateLimit`.",
        "Keys are spread over 8 objects by default. Pass `{ shards }` to change that once, before launch, since changing it moves keys and signs out sessions kept only in storage.",
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "`AuthwardStore` answers only your own Worker, through its binding. It checks every call before writing: keys up to 512 characters, values up to 64 KiB, positive expiries and whole-number limits.",
        "Each object runs one call at a time, so two requests at the same moment can't both slip under a limit.",
        "If the store fails, the request fails. A broken store never lets sign-in attempts through unchecked.",
        "Expired keys are removed by an alarm, so old sessions don't pile up.",
      ],
    },
    { type: "callout", tone: "warn", text: "Password hashing takes about 250 ms of CPU. The Workers free plan allows 10 ms of CPU per request, so use a paid plan, or sign in with passkeys, magic links or social providers." },
    { type: "p", text: "To send emails and webhooks after the response, set `advanced.waitUntil` to `waitUntil` from `cloudflare:workers`." },
    { type: "h2", text: "Related pages" },
    { type: "list", items: ["[Cloudflare D1](/docs/adapters/cloudflare-d1) with Drizzle instead of Kysely.", "[Hono](/docs/integrations/hono) for reading the session and guarding routes.", "[Email templates](/docs/plugins/email-templates) with Cloudflare's own email binding."] },
  ],
};
