import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const apiKey: DocPage = {
  slug: "plugins/api-key",
  title: "API keys",
  description: "Keys for scripts, services and AI agents: shown once, stored hashed, scoped and expiring.",
  blocks: [
    { type: "p", text: "The `apiKey` plugin gives scripts, services and AI agents a key to call your API. A key is shown once and only its SHA-256 hash is stored. It expires, carries only the permissions it was given, and has its own request limit. For a walk-through with screens, see [API keys for your customers](/docs/guides/api-keys)." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { apiKey } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [apiKey({ grantablePermissions: { project: ["read", "write"] } })],\n});` },
        { label: "Client", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { apiKeyClient } from "@authward/plugins/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [apiKeyClient()] });` },
        { label: "Check a key", lang: "ts", filename: "api.ts", code: `const result = await auth.api.verifyApiKey({\n  body: { key: request.headers.get("x-api-key") ?? "", permissions: { project: ["read"] } },\n});\nif (!result.valid) return new Response("Unauthorized", { status: 401 });` },
      ],
    },
    updateDatabase("It adds an `apiKey` table."),
    { type: "h2", text: "Make and manage keys" },
    { type: "code", lang: "ts", code: `const { data } = await authClient.apiKey.create({ name: "CI", permissions: { project: ["read"] } });\n// Show data.key once, then never again.\n\nawait authClient.apiKey.list();\nawait authClient.apiKey.update({ keyId, enabled: false });\nawait authClient.apiKey.rotate({ keyId, gracePeriod: 3600 }); // the old key works one more hour\nawait authClient.apiKey.delete({ keyId });` },
    { type: "p", text: "With the [organization](/docs/plugins/organization) plugin, pass `organizationId` to `create` and `list`. Such a key belongs to the organization and stays when the person who made it leaves." },
    { type: "h2", text: "What makes a key safe" },
    {
      type: "list",
      items: [
        "Keys are 256 random bits behind a prefix (`agk_` by default), so secret scanners can spot a leaked one.",
        "Only the hash and a short `start` such as `agk_3fQa` are stored, so a database copy can't call your API.",
        "Keys expire after 90 days by default and at most after a year, unless you allow keys that never expire.",
        "A key stops working at once when it is disabled, rotated or deleted, or when its owner is banned or deleted.",
        "Every key has its own request limit (100 a minute by default), with `retryAfter` when it runs out.",
      ],
    },
    { type: "h2", text: "Endpoints" },
    {
      type: "table",
      head: ["Route", "Who"],
      rows: [
        ["`POST /api-key/create`, `/api-key/rotate`", "Signed-in user, recent sign-in"],
        ["`GET /api-key/list`, `/api-key/get`", "Signed-in user, own keys only"],
        ["`POST /api-key/update`, `/api-key/delete`", "Signed-in user, own keys only"],
        ["`auth.api.issueApiKey`", "Server only: any user, permissions and limit"],
        ["`auth.api.revokeApiKey`", "Server only: turns a leaked key off, and its owner can't undo it"],
        ["`auth.api.verifyApiKey`", "Server only"],
      ],
    },
    { type: "p", text: "Another user's key always reads as not found. Users can ask only for permissions in `grantablePermissions`, and can't change their key's limit." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`grantablePermissions`", "none", "Permissions users may ask for, or a function of the user"],
        ["`defaultPermissions`", "none", "Permissions every key gets"],
        ["`authorize`", "none", "What a key's owner may do now, asked at every check, so a key weakens when its owner is demoted"],
        ["`prefix`", "`agk_`", "The start of every key"],
        ["`defaultExpiresIn`", "90 days", "Seconds a key works when none is asked for"],
        ["`maxExpiresIn`", "365 days", "The longest life a key can ask for"],
        ["`allowNoExpiry`", "`false`", "Allow keys that never expire"],
        ["`maxKeysPerUser`, `maxKeysPerOrganization`", "`50`", "Most keys one owner holds"],
        ["`rateLimit`", "100 a minute", "`{ window, max }` for each key, or `false`"],
      ],
    },
    { type: "callout", tone: "note", text: "`verifyApiKey` never throws for a bad key. It answers `{ valid: false, error }`, where a wrong, rotated or foreign key all read as `INVALID_API_KEY`. The other errors are `API_KEY_DISABLED`, `API_KEY_EXPIRED`, `API_KEY_FORBIDDEN` and `API_KEY_RATE_LIMITED`. Log the error, and answer callers with a plain 401." },
  ],
};
