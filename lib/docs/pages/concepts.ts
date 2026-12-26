import type { DocPage } from "../types";

export { client } from "./client";

export const api: DocPage = {
  slug: "concepts/api",
  title: "API",
  description: "Call any endpoint from the server with auth.api.",
  blocks: [
    { type: "p", text: "Every endpoint is also a typed server function on `auth.api`. Use it in server components, route handlers and jobs, without an HTTP round trip." },
    { type: "code", lang: "ts", code: `const session = await auth.api.getSession({ headers: request.headers });\n\nawait auth.api.revokeSession({\n  headers: request.headers, // who is asking\n  body: { sessionId },\n});` },
    { type: "p", text: "Pass the incoming `headers` whenever the call acts for a user, because the session cookie is in them. The name of each call is in the [endpoints reference](/docs/reference/endpoints)." },
    { type: "h2", text: "Cookies" },
    { type: "p", text: "A plain call gives you only the data, so cookies it sets, such as the session cookie of a sign-in, are lost. Ask for them when you need them:" },
    { type: "table", head: ["Option", "You get"], rows: [
      ["none", "The data, or an `AuthwardError`"],
      ["`returnHeaders: true`", "`{ data, headers }`, with the cookies in `headers.getSetCookie()`"],
      ["`asResponse: true`", "The whole `Response`, exactly what the HTTP route would send"],
      ["`rateLimit: true`", "The same per-visitor limits as the HTTP route"],
    ] },
    { type: "p", text: "Most [integrations](/docs/integrations/compatibility) have a helper that copies the cookies for you, such as `withCookies` in Next.js." },
    { type: "callout", tone: "warn", text: "`auth.api` calls skip rate limits, because most run on trusted code. When a visitor's form can trigger one, such as sign-in in a server action, pass `rateLimit: true` together with the request headers." },
    { type: "h2", text: "Errors" },
    { type: "p", text: "Server calls throw an `AuthwardError` with a stable `code`. With `asResponse: true` you get the error as a `Response` instead. See [Errors](/docs/reference/errors) for the full list." },
    { type: "code", lang: "ts", code: `import { AuthwardError } from "@authward/core";\n\ntry {\n  await auth.api.signInEmail({ body: { email, password } });\n} catch (error) {\n  if (error instanceof AuthwardError && error.code === "INVALID_EMAIL_OR_PASSWORD") {\n    // Show a friendly message\n  }\n}` },
  ],
};

export const sessions: DocPage = {
  slug: "concepts/sessions",
  title: "Session management",
  description: "How sessions are stored, refreshed, listed and revoked.",
  blocks: [
    { type: "p", text: "Each sign-in creates a session: a row with an expiry time, the browser's user agent and, when you trust a proxy header, the client IP. The cookie carries a 256-bit random token. The database keeps only its SHA-256 hash, so a stolen copy of the session table cannot sign anyone in." },
    { type: "h2", text: "Expiry and refresh" },
    { type: "code", lang: "ts", code: `createAuth({\n  session: {\n    expiresIn: 60 * 60 * 24 * 7, // 7 days (400 days at most)\n    updateAge: 60 * 60 * 24, // extend once a day while active\n    maxLifetime: 60 * 60 * 24 * 30, // sign in again after 30 days, however active\n  },\n});` },
    { type: "p", text: "A new token is issued on every sign-in and after a password change, so a token captured earlier stops working." },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`expiresIn`", "7 days", "How long a session lasts without use. At most 400 days"],
      ["`updateAge`", "1 day", "How old a session is before a request extends it"],
      ["`maxLifetime`", "30 days", "The longest a session can last, however often it is used"],
      ["`freshAge`", "10 minutes", "How recent a sign-in must be for sensitive changes"],
      ["`disableSessionRefresh`", "`false`", "Never extend, so sessions end `expiresIn` after sign-in"],
      ["`cookieCache`", "off", "See [Cookie cache](/docs/concepts/sessions#cookie-cache)"],
      ["`bearer`", "`false`", "See [Bearer tokens](/docs/concepts/sessions#bearer-tokens)"],
      ["`additionalFields`, `initialFields`, `extend`", "none", "See [Your own session data](/docs/concepts/sessions#your-own-session-data)"],
    ] },
    { type: "p", text: "Times are in seconds. A session is extended only when the new cookie can reach the browser. `auth.api.getSession({ headers })` and reads in a Next.js Server Component leave it alone, while the client's `useSession` and the session middleware of each integration extend it." },
    { type: "h2", text: "List and revoke" },
    { type: "code", lang: "ts", code: `const sessions = await auth.api.listSessions({ headers });\nawait auth.api.revokeSession({ headers, body: { sessionId: sessions[0].id } });\nawait auth.api.revokeOtherSessions({ headers, body: {} });\nawait auth.api.revokeSessions({ headers }); // every session, this one too\nawait auth.api.signOut({ headers });` },
    { type: "p", text: "A revoked session stops working on the next request. Sessions are revoked by id, so tokens never leave the cookie. Ending another session needs a sign-in within `freshAge` or the current `password`, so someone with a stolen session can't sign the owner out. Otherwise the answer is `SESSION_NOT_FRESH`." },
    { type: "h2", text: "Your own session data" },
    { type: "p", text: "Declare extra fields, fill them for each new session, and add computed values to what `getSession` answers. All of it is typed on the server and in the client." },
    { type: "code", lang: "ts", code: `createAuth({\n  session: {\n    additionalFields: { workspaceId: { type: "string", required: false } },\n    initialFields: async ({ userId }) => ({ workspaceId: await lastWorkspace(userId) }),\n    extend: async ({ user }) => ({ permissions: await permissionsOf(user.id) }),\n  },\n});\n\n// Later, from your server and after your own check\nawait auth.api.setSessionFields({ body: { sessionId, fields: { workspaceId: "w2" } } });` },
    { type: "p", text: "A client can change only fields marked `input: true`, with `updateSession`. `extend` runs on every `getSession` call, so keep it quick." },
    { type: "h2", text: "Cookie cache" },
    { type: "code", lang: "ts", code: `createAuth({ session: { cookieCache: { enabled: true, maxAge: 300 } } });` },
    { type: "callout", tone: "warn", text: "The cache is off by default. When it is on, a revoked session can keep working for up to `maxAge` seconds on requests that read the cache. Listing and revoking sessions always check the database." },
    { type: "h2", text: "Bearer tokens" },
    { type: "p", text: "Mobile apps and CLIs that can't keep cookies can turn on `session.bearer`. Responses that set the session cookie also send the signed token in a `set-auth-token` header. Send it back as `Authorization: Bearer <token>`. A raw or changed token is refused, the cookie wins when both are sent, and sign-out revokes the session at once." },
    { type: "code", lang: "ts", code: `createAuth({ session: { bearer: true } });

// In the app, after a sign-in
const token = response.headers.get("set-auth-token");
await fetch(url + "/api/auth/get-session", { headers: { authorization: \`Bearer \${token}\` } });` },
    { type: "callout", tone: "warn", text: "Off by default. Any script that can read the header can use the token, so browsers should keep using cookies, which scripts can't read." },
    { type: "h2", text: "Secondary storage" },
    { type: "p", text: "Pass `secondaryStorage` to keep sessions in a fast key-value store: [Redis](/docs/guides/shared-storage), Cloudflare KV or a Durable Object through [`@authward/workers`](/docs/integrations/cloudflare-workers), or `memoryStorage()` in tests. Keys expire with the session. Add `session.storeSessionInDatabase: true` to keep a database copy too." },
    { type: "code", lang: "ts", code: `import { redisStorage } from "@authward/core/redis";\n\ncreateAuth({\n  secondaryStorage: redisStorage({ send: (command) => client.sendCommand(command) }),\n});` },
  ],
};

export const cookies: DocPage = {
  slug: "concepts/cookies",
  title: "Cookies",
  description: "Cookie names, flags and cross-subdomain setup.",
  blocks: [
    { type: "p", text: "Session cookies are `HttpOnly`, signed with HMAC-SHA-256 and sent with `SameSite=Lax` and `Path=/`. On HTTPS they are `Secure` and carry the `__Host-` prefix, so no other host, not even a subdomain, can set or replace them. A tampered cookie is cleared." },
    { type: "table", head: ["Cookie", "Purpose"], rows: [["`authward.session_token`", "The signed session token"], ["`authward.session_data`", "Optional signed session cache"]] },
    { type: "code", lang: "ts", code: `createAuth({ advanced: { cookiePrefix: "my-app", useSecureCookies: true } });` },
    { type: "h2", text: "Cross-site requests" },
    { type: "p", text: "Every request that changes something must come from `baseURL` or one of `trustedOrigins`, read from the `Origin` header, then `Referer`. A request that sends neither and carries cookies is refused unless the browser marks it same-origin. Refused requests get `403 INVALID_ORIGIN`." },
    { type: "h2", text: "Client IP" },
    { type: "p", text: "No proxy header is trusted by default. Name the one your host sets, so sessions record the real client address and [rate limits](/docs/concepts/rate-limit) count per visitor. Never list a header that visitors can set themselves." },
    { type: "code", lang: "ts", code: `createAuth({ advanced: { ipAddressHeaders: ["cf-connecting-ip"] } });` },
    { type: "h2", text: "Subdomains" },
    { type: "p", text: "To share the session between `app.example.com` and `api.example.com`, set the parent domain. These cookies use the `__Secure-` prefix instead, and every subdomain can read and set them." },
    { type: "code", lang: "ts", code: `createAuth({\n  advanced: { crossSubDomainCookies: { enabled: true, domain: "example.com" } },\n});` },
    { type: "h2", text: "Apps on another site" },
    { type: "p", text: "`SameSite=Lax` cookies aren't sent between two different sites, such as `my-app.vercel.app` and `my-api.fly.dev`, or inside someone else's iframe. CORS headers don't change that. In order of preference:" },
    { type: "list", ordered: true, items: [
      "Put both on one domain, or proxy `/api/auth` through the app's own host.",
      "Set `advanced.cookies: { sameSite: \"none\", partitioned: true }`. It needs HTTPS, and an embedded app stays signed in only inside that site.",
      "Use [bearer tokens](/docs/concepts/sessions#bearer-tokens), which scripts on the page can read.",
    ] },
  ],
};

export const database: DocPage = {
  slug: "concepts/database",
  title: "Database",
  description: "Core tables and how plugins extend them.",
  blocks: [
    { type: "p", text: "Authward needs four core tables. Plugins add their own tables or columns, and the CLI writes the schema for you." },
    { type: "table", head: ["Table", "Holds"], rows: [["user", "Name, email, email verified, image"], ["session", "Expiry, IP address, device, user"], ["account", "One row per sign-in method: the password hash, or a provider's encrypted tokens"], ["verification", "Hashes of emailed links and codes, until they are used or expire"]] },
    { type: "h2", text: "Extra fields" },
    { type: "p", text: "Add your own columns to the user. They are typed on the server and in the client, sign-up accepts them, and a field with `required: false` or a `defaultValue` is optional there. Set `input: false` on a field users must not set themselves, such as a plan." },
    { type: "code", lang: "ts", code: `createAuth({\n  user: {\n    additionalFields: {\n      locale: { type: "string", defaultValue: "en" },\n      plan: { type: "string", defaultValue: "free", input: false },\n    },\n  },\n});` },
    { type: "callout", tone: "note", text: "Run `npx @authward/cli generate` (or `migrate` with Kysely) again after you add a plugin or a field. See [Adapters](/docs/adapters) for table names, column names and ids." },
  ],
};

export const hooks: DocPage = {
  slug: "concepts/hooks",
  title: "Hooks",
  description: "Run your own code before or after any endpoint.",
  blocks: [
    { type: "p", text: "Hooks let you add rules without forking the library. A `before` hook sees the raw input. Throw to stop the request, or return `{ body, query }` to replace the input. An `after` hook gets the `result` and the `responseHeaders`, and may return a new result." },
    { type: "code", lang: "ts", code: `import { AuthwardError } from "@authward/core";\n\ncreateAuth({\n  hooks: {\n    before: async ({ path, body }) => {\n      const { email = "" } = (body ?? {}) as { email?: string }; // not validated yet\n      if (path === "/sign-up/email" && email.endsWith("@blocked.example")) {\n        throw new AuthwardError("FORBIDDEN", { message: "Sign-ups from this domain are closed." });\n      }\n      return undefined;\n    },\n    after: async ({ path, responseHeaders }) => {\n      if (path === "/sign-out") responseHeaders.append("set-cookie", "cart=; Path=/; Max-Age=0");\n    },\n  },\n});` },
    { type: "callout", tone: "note", text: "A hook on one path doesn't cover other ways to do the same thing. People can also sign up with a provider or a magic link, so put a rule about every new user in a database hook." },
    { type: "h2", text: "Database hooks" },
    { type: "p", text: "`databaseHooks` run around every write to a table, whichever endpoint caused it. `before` may return changed data, or `false` to cancel. `after` runs once the row is saved." },
    { type: "code", lang: "ts", code: `createAuth({\n  databaseHooks: {\n    user: {\n      create: {\n        before: (user) => (String(user.email).endsWith("@blocked.example") ? false : user),\n        after: async (user) => sendWelcomeEmail(String(user.email)),\n      },\n    },\n  },\n});` },
    { type: "h2", text: "Security events" },
    { type: "p", text: "To react to things such as a sign-in, a failed password or a changed email, use `onEvent`. It gets every [event](/docs/reference/events), from every plugin. An error in it is logged and changes nothing." },
    { type: "code", lang: "ts", code: `createAuth({\n  onEvent: async (event) => {\n    if (event.type === "password.changed") await notifySecurityTeam(event.userId);\n  },\n});` },
  ],
};

export const rateLimit: DocPage = {
  slug: "concepts/rate-limit",
  title: "Rate limit",
  description: "Limits per IP and path, with memory, database or secondary storage.",
  blocks: [
    { type: "p", text: "Rate limits are on by default for HTTP requests. Server calls through `auth.api` skip them, unless you pass `rateLimit: true`." },
    { type: "table", head: ["Paths", "Default"], rows: [
      ["Every route", "100 requests per 60 seconds, per IP and path"],
      ["Sign-in, sign-up, two-factor, password reset, verification email, password and email change, account deletion", "3 per 10 seconds"],
    ] },
    { type: "code", lang: "ts", code: `createAuth({\n  rateLimit: {\n    window: 60,\n    max: 100,\n    storage: "database", // or "memory", "secondary-storage"\n    customRules: {\n      "/sign-in/email": { window: 60, max: 5 },\n      "/get-session": false,\n    },\n  },\n  advanced: { ipAddressHeaders: ["cf-connecting-ip"] },\n});` },
    { type: "p", text: "Counters live in memory by default, or in `secondaryStorage` when you set one that can count. A limited request gets `429 TOO_MANY_REQUESTS` with a `Retry-After` header. Plugins can add limits for their own paths, and your `customRules` win. IPv6 addresses are counted by their first 64 bits, so one client can't rotate addresses to dodge a limit." },
    { type: "p", text: "Password sign-ins also lock an email or phone number after repeated wrong passwords: first for the network they came from, then for everyone. See [Security model](/docs/concepts/security)." },
    { type: "callout", tone: "warn", text: "Limits need the client IP, so set `advanced.ipAddressHeaders` to the header your host sets. Without it, everyone shares one count on sign-in and other sensitive paths, with 20 times the limit, and other paths aren't limited. A Node.js server that visitors reach directly uses the address of the connection and needs no header. On serverless, memory counters reset, so use database or secondary storage." },
    { type: "p", text: "You can also pass your own counter store as `store`: an object with `hit(key, rule, now)` that returns `{ count, resetAt }` and counts atomically. On Cloudflare Workers, use `durableObjectRateLimit` from [`@authward/workers`](/docs/integrations/cloudflare-workers)." },
  ],
};

export const risk: DocPage = {
  slug: "concepts/risk-and-trust",
  title: "Risk and trust",
  description: "How a sign-in is scored and what happens at each score.",
  blocks: [
    { type: "p", text: "With the [riskChecks](/docs/plugins/risk-checks) plugin, each password sign-in gets a score from 0 to 100. Each signal adds a fixed weight, so any score can be checked by hand." },
    { type: "table", head: ["Signal", "Adds", "When"], rows: [
      ["New device", "40", "The user has signed in before, never from this browser"],
      ["New country", "20", "The country is not one the user signed in from"],
      ["Impossible travel", "40", "Over 100 km from the last sign-in, faster than 900 km/h"],
      ["Recent failures", "5 each, up to 20", "Wrong passwords in the last 15 minutes"],
      ["IP reputation", "up to 20", "Your own check says the IP is risky"],
    ] },
    { type: "h2", text: "Outcomes" },
    { type: "table", head: ["Score", "Outcome"], rows: [["0 to 29", "Signed in"], ["30 to 79", "A one-time code is needed"], ["80 to 100", "Blocked and logged"]] },
    { type: "h2", text: "How plugins agree" },
    { type: "p", text: "Every sign-in plugin first adds facts (such as \"this browser is trusted\"), then answers allow, challenge or block. The strictest answer wins. A [trusted device](/docs/plugins/trusted-devices) skips the two-factor code but not a risk block." },
    { type: "p", text: "A browser is known by a signed cookie, so clearing cookies makes it a new device. A user with no history yet, such as one an admin created, is not flagged at their first sign-in. Try the scores in the [demo](/demo)." },
  ],
};

export const typescript: DocPage = {
  slug: "concepts/typescript",
  title: "TypeScript",
  description: "Infer session and user types from your setup.",
  blocks: [
    { type: "p", text: "Types follow your configuration. Extra fields and plugin fields show up on the user and session without any manual typing, on the server and in the client." },
    { type: "code", lang: "ts", code: `import type { auth } from "@/lib/auth";\n\nexport type User = typeof auth.$Infer.User;\nexport type Session = typeof auth.$Infer.Session;` },
    { type: "callout", tone: "note", text: "Turn on `strict` in tsconfig.json. Some inferred types need it." },
    { type: "p", text: "Import `auth` with `import type` in browser code. The types come along and the server code doesn't." },
  ],
};
