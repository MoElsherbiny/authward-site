import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const clientCredentials: DocPage = {
  slug: "plugins/client-credentials",
  title: "Machine-to-machine",
  description: "OAuth 2.0 client credentials: short-lived JWTs for services and jobs with no user.",
  blocks: [
    { type: "p", text: "Turn on `clientCredentials` in the `jwt` plugin to let a worker, a cron job or another service get a short-lived JWT with its own id and secret. Other services check it with the public JWKS, the same way as a user's token." },
    installTabs("@authward/jwt"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { jwt } from "@authward/jwt";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    jwt({\n      clientCredentials: {\n        scopes: ["invoices:read", "invoices:write"],\n        expiresIn: 300, // 5 minutes\n      },\n    }),\n  ],\n});` },
        { label: "Make a client", lang: "ts", filename: "scripts/client.ts", code: `const { client, clientSecret } = await auth.api.createOAuthClient({\n  body: { name: "Billing worker", scopes: ["invoices:read"] },\n});\n// Give client.clientId and clientSecret to the worker now. Only the hash is stored.` },
        { label: "Get a token", lang: "bash", filename: "worker.sh", code: `curl -X POST https://app.example.com/api/auth/oauth2/token \\\n  -u "$CLIENT_ID:$CLIENT_SECRET" \\\n  -d grant_type=client_credentials \\\n  -d scope=invoices:read` },
        { label: "Check it", lang: "ts", filename: "api.ts", code: `import { createJwtVerifier } from "@authward/jwt/verify";\n\nconst verify = createJwtVerifier({\n  jwksUrl: "https://app.example.com/api/auth/jwks",\n  issuer: "https://app.example.com",\n  audience: "https://app.example.com", // the jwt() audience; the issuer by default\n  typ: "client+jwt",\n});\n\nconst claims = await verify(token);\nif (!String(claims?.scope).split(" ").includes("invoices:read")) {\n  return new Response("Forbidden", { status: 403 });\n}` },
      ],
    },
    updateDatabase("It adds an `oauthClient` table next to `jwks`."),
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`scopes`", "none", "Every scope a client may hold"],
        ["`resources`", "none", "APIs a client may ask a token for with `resource`"],
        ["`expiresIn`", "`300`", "Seconds a token lasts, never longer than the JWT `expiresIn`"],
        ["`maximumClients`", "`100`", "How many clients may exist"],
      ],
    },
    { type: "h2", text: "Manage clients" },
    {
      type: "table",
      head: ["Server call", "What it does"],
      rows: [
        ["`createOAuthClient`", "Makes a client and shows its secret once"],
        ["`listOAuthClients`", "Lists clients without their secrets"],
        ["`updateOAuthClient`", "Changes the name or scopes, or turns it off"],
        ["`rotateOAuthClientSecret`", "Gives a new secret. The old one stops at once, or after `overlap` seconds"],
        ["`deleteOAuthClient`", "Deletes the client"],
      ],
    },
    { type: "callout", tone: "note", text: "The token carries `client_id`, `scope` and `token_use: \"client\"`. Check `token_use` in any API that takes both kinds of token, so a client is never read as a user." },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "Secrets are 256 bits, stored only as a SHA-256 hash and compared in constant time.",
        "A wrong secret and an unknown, disabled or expired client all get the same `invalid_client` answer.",
        "A client holds only scopes you configured, and asks only for scopes it holds.",
        "The token route takes form posts only, refuses repeated parameters, is rate-limited and never cached.",
        "Client management runs only from server code; over HTTP those routes answer 404.",
        "Every change, failed sign-in and issued token is an audit event.",
      ],
    },
  ],
};
