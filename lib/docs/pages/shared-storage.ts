import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const sharedStoragePage: DocPage = {
  slug: "guides/shared-storage",
  title: "Shared storage with Redis",
  description: "Keep sessions, rate limits and lockouts in Redis, Valkey or Upstash.",
  blocks: [
    { type: "p", text: "With several servers, or on a serverless host, counters in memory are not shared, so an attacker gets a fresh limit on each server. Put them in the database with `rateLimit: { storage: \"database\" }`, or in Redis, Valkey or Upstash, through any client. `redisStorage` takes a function that sends one command:" },
    installTabs("@authward/core redis"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { redisStorage } from "@authward/core/redis";\nimport { createClient } from "redis";\n\nconst client = createClient({ url: process.env.REDIS_URL });\nawait client.connect();\n\nexport const auth = createAuth({\n  // ...\n  secondaryStorage: redisStorage({ send: (command) => client.sendCommand(command) }),\n  rateLimit: { storage: "secondary-storage" },\n});` },
    { type: "p", text: "With ioredis, pass `([name, ...args]) => client.call(name, ...args)` as `send`. For a Redis you share with other apps, set `prefix`." },
    {
      type: "list",
      items: [
        "Sessions move to Redis too. Set `session: { storeSessionInDatabase: true }` to keep them in the database as well, so they survive a Redis flush.",
        "Rate limits and lockouts count in one atomic step.",
        "On Cloudflare Workers, use a [Durable Object](/docs/integrations/cloudflare-workers) instead.",
      ],
    },
    { type: "callout", tone: "warn", text: "Use the `noeviction` policy or a Redis of its own. An evicted session signs a user out, and an evicted counter forgets failed sign-ins." },
  ],
};
