import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const jwt: DocPage = {
  slug: "plugins/jwt",
  title: "JWT and JWKS",
  description: "Short-lived JWTs and a public JWKS, so other services can check who is calling.",
  blocks: [
    { type: "p", text: "A JWT is a signed token that says who the user is. `@authward/jwt` gives the signed-in user a short-lived one, and publishes the public keys to check it with, called a JWKS. Your other services check the token with only those public keys: no database, no shared secret and no call to the auth server." },
    installTabs("@authward/jwt"),
    {
      type: "tabs",
      tabs: [
        { label: "Auth server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { jwt } from "@authward/jwt";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [jwt({ audience: "https://api.example.com" })],\n});` },
        { label: "Client", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { jwtClient } from "@authward/jwt/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [jwtClient()] });\n\nconst { data } = await authClient.token();\nif (data) {\n  await fetch("https://api.example.com/invoices", {\n    headers: { authorization: \`Bearer \${data.token}\` },\n  });\n}` },
        { label: "Other service", lang: "ts", filename: "api.ts", code: `import { createJwtVerifier } from "@authward/jwt/verify";\n\nconst verify = createJwtVerifier({\n  jwksUrl: "https://example.com/api/auth/jwks",\n  issuer: "https://example.com",\n  audience: "https://api.example.com",\n});\n\nconst claims = await verify(token); // null when the token is not valid` },
      ],
    },
    updateDatabase("It adds a `jwks` table."),
    { type: "p", text: "`issuer` and `audience` in the verifier must match the token's. By default both are your `baseURL`. With the [OpenID Connect provider](/docs/plugins/oidc-provider) on, the issuer is `baseURL` plus `/api/auth`." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`issuer`", "`baseURL`", "The `iss` claim"],
        ["`audience`", "the issuer", "The `aud` claim"],
        ["`expiresIn`", "`900`", "Seconds a token lasts, at most one day"],
        ["`algorithm`", "`ES256`", "Or `EdDSA` or `RS256`. Name it in the verifier's `algorithms` too"],
        ["`definePayload`", "`email`, `email_verified`, `name`", "Your own claims"],
        ["`rotateEvery`", "30 days", "How often a new key takes over, in seconds"],
        ["`gracePeriod`", "1 day", "How long an old key stays published, in seconds"],
        ["`clientCredentials`", "off", "Tokens for [services with no user](/docs/plugins/client-credentials)"],
        ["`oidcProvider`", "off", "Makes your app a [sign-in provider](/docs/plugins/oidc-provider)"],
      ],
    },
    { type: "h2", text: "Tokens" },
    {
      type: "list",
      items: [
        "Every token has `iss`, `aud`, `sub` (the user id), `iat`, `exp`, a random `jti`, and a `kid` in its header.",
        "By default it also has `email`, `email_verified` and `name`. Change them with `definePayload`, which can't replace the claims above.",
        "Tokens last 15 minutes by default and at most a day.",
        "A token made while an admin impersonates a user carries `act: { sub: adminId }`.",
        "`auth.api.signJwt` signs a token for any subject, such as a background worker. It is server-only.",
      ],
    },
    { type: "h2", text: "Keys" },
    { type: "p", text: "ES256 is the default, with EdDSA and RS256 as options. The private key is sealed with your app secret before it is stored and never leaves the server. A new key is made every 30 days, and is published an hour before it signs. The old one stays in the JWKS for a grace period, never shorter than a token's life, and is then deleted." },
    { type: "p", text: "After a leak, `auth.api.rotateSigningKeys({ body: { revoke: true } })` deletes every key and makes a new one. All tokens signed before stop working." },
    { type: "h2", text: "What the verifier checks" },
    {
      type: "list",
      items: [
        "The signature, with only the algorithms you allow, so `alg: none` and HMAC tricks are refused.",
        "`iss`, `aud` and `exp`, with 5 seconds of clock tolerance.",
        "It fetches the JWKS once, caches it, and fetches again when a token names a new key.",
        "It refuses a plain `http:` JWKS address unless you set `allowInsecureUrl` for local development.",
        "When the JWKS can't be fetched it throws `JwksUnavailableError`, because nobody can say then whether the token is valid. Answer 503, not 401.",
      ],
    },
    { type: "callout", tone: "warn", text: "A JWT is checked without calling the auth server, so revoking a session does not stop its tokens until they expire. Keep `expiresIn` short where that matters." },
  ],
};
