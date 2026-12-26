import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const mcpAuth: DocPage = {
  slug: "plugins/mcp-auth",
  title: "Agent and MCP sign-in",
  description: "Let AI agents call your API or MCP server for your users, with tokens that only work there.",
  blocks: [
    { type: "p", text: "MCP, the Model Context Protocol, is how AI apps reach outside tools. AI agents and MCP clients sign users in through the [OpenID Connect provider](/docs/plugins/oidc-provider), then call your API with the access token. List the APIs they may ask for in `resources`, and protect each API with `createResourceGuard()` from `@authward/jwt/resource`. The guard needs only your public JWKS, so it runs in any Worker or Node server." },
    installTabs("@authward/jwt"),
    {
      type: "tabs",
      tabs: [
        { label: "Auth server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { jwt } from "@authward/jwt";\n\nexport const auth = createAuth({\n  // ...\n  baseURL: "https://example.com",\n  plugins: [\n    jwt({\n      oidcProvider: {\n        loginPage: "/sign-in",\n        consentPage: "/consent",\n        scopes: ["notes:read", "notes:write"],\n        resources: ["https://mcp.example.com/mcp"],\n        clientIdMetadata: { scopes: ["openid", "notes:read"] },\n        dynamicRegistration: { scopes: ["openid", "notes:read"] },\n      },\n    }),\n  ],\n});` },
        { label: "MCP server", lang: "ts", filename: "worker.ts", code: `import { createResourceGuard } from "@authward/jwt/resource";\n\nconst guard = createResourceGuard({\n  resource: "https://mcp.example.com/mcp",\n  issuer: "https://example.com/api/auth",\n  jwksUrl: "https://example.com/api/auth/jwks",\n  scopes: ["notes:read", "notes:write"],\n});\n\nexport default {\n  async fetch(request: Request) {\n    if (new URL(request.url).href === guard.metadataUrl) return guard.metadataResponse();\n    const result = await guard.check(request, ["notes:read"]);\n    if (!result.ok) return result.response;\n    return handleMcp(request, result.claims.sub); // your MCP server, with the user's id\n  },\n};` },
      ],
    },
    { type: "p", text: "The server also needs the provider's tables, a sign-in page and a consent page. [OpenID Connect provider](/docs/plugins/oidc-provider#let-a-first-app-in) has those steps." },
    { type: "h2", text: "How clients identify themselves" },
    { type: "p", text: "Current MCP clients send the URL of a metadata document as their client id, which `clientIdMetadata` accepts. Older ones register themselves, which `dynamicRegistration` allows. The MCP authorization spec of 2026-07-28 deprecates registration but keeps it for older clients, so turn on both while you need to. For a client that can do neither, make one with `createOidcClient`." },
    { type: "h2", text: "Check that it works" },
    { type: "p", text: "Call the server with no token. The answer should be 401 with a `WWW-Authenticate` header, and the address in it should answer with JSON that names your auth server." },
    { type: "code", lang: "bash", code: "curl -i https://mcp.example.com/mcp\ncurl https://mcp.example.com/.well-known/oauth-protected-resource/mcp" },
    { type: "h2", text: "What the guard answers" },
    {
      type: "table",
      head: ["Request", "Answer"],
      rows: [
        ["No token", "`401` with `resource_metadata`, so the client can find your auth server."],
        ["Bad, expired or another API's token", "`401` with `error=\"invalid_token\"`."],
        ["Missing a scope", "`403` with `error=\"insufficient_scope\"` and the scopes needed."],
        ["The signing keys can't be fetched", "`503` with `Retry-After`. The token may be fine, so the client should keep it."],
        ["Valid token with the scopes", "`{ ok: true, claims, scopes }`."],
      ],
    },
    { type: "h2", text: "Options of the guard" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`resource`, `issuer`, `jwksUrl`", "required", "This API's URL, your auth server's issuer, and its `/jwks` route"],
        ["`scopes`, `resourceName`", "none", "Listed in the metadata"],
        ["`algorithms`", "`[\"ES256\"]`", "Accepted signing algorithms"],
        ["`typ`", "`at+jwt`", "Token types. Add `client+jwt` to let [services](/docs/plugins/client-credentials) in too"],
        ["`clockTolerance`", "`5`", "Seconds of clock difference, 0 to 60"],
        ["`claimProof`", "this process's memory", "Remembers used DPoP proofs across servers"],
        ["`onError`", "none", "Called when the keys can't be fetched"],
        ["`allowInsecureUrl`", "`false`", "Allows `http:` for local development"],
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "The API is put in the token's `aud` (RFC 8707), and the guard refuses any other audience, so a token given to one server can't be replayed against another.",
        "Only the APIs you list are accepted. A resource swapped between sign-in and the token request is refused, and an API you remove gets no new tokens.",
        "Tokens are read from the Authorization header only, and only `https` URLs are allowed outside local development.",
        "The guard never throws for a bad token, and the JWKS is cached and refreshed when keys rotate.",
      ],
    },
    { type: "callout", tone: "note", text: "Revoking an app stops its refresh token at once, but an access token already issued works until it expires. Keep `accessTokenExpiresIn` short for agents, or ask `/oidc/introspect` when a call must know at once." },
  ],
};
