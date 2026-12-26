import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const oidcProvider: DocPage = {
  slug: "plugins/oidc-provider",
  title: "OpenID Connect provider",
  description: "Let other apps and AI agents sign your users in, with consent and narrow scopes.",
  blocks: [
    { type: "p", text: "The `oidcProvider` option of `jwt()` turns your app into a sign-in provider, like \"Sign in with Google\" but for your own users. It adds the authorization code flow with PKCE, ID tokens, userinfo, rotating refresh tokens, revocation, introspection, logout, discovery and, if you turn them on, client metadata documents and dynamic registration for MCP clients and agents." },
    installTabs("@authward/jwt"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { jwt } from "@authward/jwt";\n\nexport const auth = createAuth({\n  // ...\n  baseURL: "https://example.com",\n  plugins: [\n    jwt({\n      oidcProvider: {\n        loginPage: "/sign-in",\n        consentPage: "/consent",\n        scopes: ["notes:read"],\n      },\n    }),\n  ],\n});` },
        { label: "Add a client", lang: "ts", filename: "scripts/add-client.ts", code: `const { client, clientSecret } = await auth.api.createOidcClient({\n  body: {\n    name: "Notes app",\n    type: "confidential", // or "public" for SPAs and mobile apps\n    redirectURIs: ["https://notes.example.org/callback"],\n    scopes: ["openid", "profile", "email", "offline_access", "notes:read"],\n  },\n});\n// clientSecret is shown once. Only its hash is stored.` },
        { label: "Consent page", lang: "ts", filename: "app/consent/actions.ts", code: `// Show what the app asks for:\nconst info = await auth.api.oidcConsentInfo({\n  query: { consent_request },\n  headers: await headers(),\n});\n// Then send the user's answer and follow redirectTo:\nconst { redirectTo } = await auth.api.oidcConsent({\n  body: { consentRequest: consent_request, accept: true },\n  headers: await headers(),\n});` },
      ],
    },
    updateDatabase("It adds the `jwks` table and seven that start with `oidc`."),
    { type: "h2", text: "Let a first app in" },
    {
      type: "steps",
      items: [
        { title: "Turn the provider on", text: "The issuer is `baseURL` plus your `basePath`, here `https://example.com/api/auth`." },
        { title: "Have a sign-in page that sends people back", text: "It gets `callbackURL` in its query. Send the browser there unchanged after the sign-in. With `prompt=login`, show the form even to someone who is signed in." },
        { title: "Have a consent page", text: "It gets `consent_request` in its query. The [prebuilt screens](/docs/ui/components#hosted-pages) have both pages." },
        { title: "Add a client", text: "Give the app's developers the issuer, the client id, the secret if it has one, and the scopes. Any OpenID Connect library finds the rest from the issuer." },
      ],
    },
    { type: "p", text: "Some clients look for the discovery documents at the root of your site. Serve them there too with `wellKnownHandler(auth)` from `@authward/jwt`, in front of your other routes. It gives `null` for every other request." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`loginPage`, `consentPage`", "required", "Your pages: a path or an `https` URL"],
        ["`logoutPage`", "a built-in page", "Your \"Sign out?\" page"],
        ["`scopes`", "none", "Your own scopes, besides `openid`, `profile`, `email` and `offline_access`"],
        ["`resources`", "none", "APIs that apps may ask tokens for. Up to 20"],
        ["`accessTokenExpiresIn`", "the `jwt()` lifetime", "Seconds an access token lasts"],
        ["`idTokenExpiresIn`", "`600`", "Seconds an ID token lasts"],
        ["`refreshTokenExpiresIn`", "30 days", "Seconds until a sign-in ends, however often it is refreshed"],
        ["`clientIdMetadata`", "off", "`{ scopes, allowedHosts }` takes client metadata documents, as current MCP clients use"],
        ["`dynamicRegistration`", "off", "`{ scopes, allow }` lets apps register themselves"],
        ["`maximumClients`", "`100`", "Most clients of each kind"],
        ["`authorize`", "everyone", "Who may use which app"],
        ["`getIdTokenClaims`, `getUserinfoClaims`, `getAccessTokenClaims`", "none", "Your own claims"],
      ],
    },
    { type: "p", text: "Every option is in [All options](/docs/reference/all-options). ID tokens use ES256. A client that only knows RS256 needs `idTokenAlgorithm: \"RS256\"` when you create it." },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`GET /.well-known/openid-configuration`", "Discovery, also served as `oauth-authorization-server`."],
        ["`GET /oidc/authorize`", "Starts the flow in the user's browser."],
        ["`GET`, `POST /oidc/consent`", "What the user is asked, and their answer."],
        ["`POST /oidc/token`", "Codes and refresh tokens for tokens."],
        ["`GET /oidc/userinfo`", "Claims the scopes allow."],
        ["`POST /oidc/par`", "Takes the authorization request ahead of the redirect."],
        ["`GET`, `POST /oidc/logout`", "Signs the user out for an app."],
        ["`POST /oidc/revoke`, `/oidc/introspect`", "Revoke a refresh token, or check one of your own tokens."],
        ["`POST /oidc/register`", "Lets an app register itself, when turned on."],
        ["`GET /oidc/consents`, `POST /oidc/consents/revoke`", "The user's apps, and taking one's access away."],
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "PKCE with S256 is required for every client. The implicit flow, `plain` and request objects are refused.",
        "Redirect URIs match exactly. A wrong client or redirect URI shows an error and never redirects, and every redirect carries `iss`.",
        "Codes last 60 seconds and work once. A second use ends the sign-in it belongs to.",
        "Refresh tokens rotate on every use. An old one used again, or one used by another client, revokes the whole family.",
        "Secrets, codes and refresh tokens are stored only as hashes, and client secrets are compared in constant time.",
        "Revoking an app, banning a user or disabling a client stops its refresh tokens at once, and its access tokens fail at userinfo and introspection. A service that checks the JWT on its own takes it until it expires, so keep `accessTokenExpiresIn` short. Impersonated sessions can never give consent.",
        "Self-registered apps are always public, limited to the scopes you list, always need consent, and have their own client limit.",
      ],
    },
    { type: "callout", tone: "note", text: "Serve your consent page with `frame-ancestors 'none'`. The OpenID Foundation's conformance suite has not been run against this provider. Not supported: signed request objects, the `claims` parameter, encrypted tokens, pairwise subject ids, mutual TLS and front-channel logout. To protect an API or MCP server, see [Agent and MCP sign-in](/docs/plugins/mcp-auth)." },
  ],
};
