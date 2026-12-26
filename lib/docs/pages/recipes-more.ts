import type { DocPage } from "../types";

export const apiKeysGuide: DocPage = {
  slug: "guides/api-keys",
  title: "API keys for your customers",
  description: "Let users create scoped keys for their own scripts, and check them in your API.",
  blocks: [
    { type: "p", text: "Customers who call your API from scripts and servers need a key, not a password. Each key belongs to a user, carries only the permissions it was given, can expire and has its own rate limit. Only a hash is stored, so a database leak doesn't leak working keys." },
    {
      type: "steps",
      items: [
        { title: "Decide what a key may do", text: "Users can only give keys permissions from this list. Then update your database with `npx @authward/cli generate` or `migrate`, because the plugin adds a table.", code: { lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { apiKey } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [apiKey({ grantablePermissions: { project: ["read", "write"] } })],\n});` } },
        { title: "Let users create and manage keys", text: "Add `apiKeyClient()` from `@authward/plugins/client` to the client. `<ApiKeys />` then lists, creates, rotates and deletes keys. The full key is shown once, right after it is made.", code: { lang: "tsx", code: `import { ApiKeys } from "@authward/react-ui";\n\n<ApiKeys />` } },
        { title: "Check the key in your API", text: "Check it before doing any work, and ask for exactly the permission the route needs.", code: { lang: "ts", code: `const result = await auth.api.verifyApiKey({\n  body: { key: request.headers.get("x-api-key") ?? "", permissions: { project: ["read"] } },\n});\nif (!result.valid) return new Response("Unauthorized", { status: 401 });` } },
      ],
    },
    { type: "h2", text: "Good habits" },
    {
      type: "list",
      items: [
        "Send keys in a header, never in the URL, where they end up in logs.",
        "Give keys an expiry and let customers rotate them. Rotating stops the old secret at once, or after a `gracePeriod` you choose.",
        "Return the same 401 for a missing, wrong or expired key, so callers can't tell which.",
        "For machine-to-machine access without a user, use [client credentials](/docs/plugins/client-credentials) instead.",
      ],
    },
    { type: "p", text: "Every option is on the [API key plugin](/docs/plugins/api-key) page." },
  ],
};

export const enterpriseSso: DocPage = {
  slug: "guides/enterprise-sso",
  title: "Enterprise SSO, step by step",
  description: "Sign customers in with their own Okta, Entra ID or Google Workspace, and let their IT team set it up.",
  blocks: [
    { type: "p", text: "Larger customers want their staff to sign in with the company's identity provider, and to remove access in one place when someone leaves. This guide sets up single sign-on per organization, user provisioning and a self-service setup page for the customer's IT team." },
    {
      type: "steps",
      items: [
        {
          title: "Add the plugins",
          text: "`sso` adds OpenID Connect connections, `scim` lets the identity provider create and remove users, and `ssoSetup` gives IT a setup link. Add `saml()` from `@authward/saml` for providers that only speak SAML. Then update your database, and make sure your auth route accepts `PUT`, `PATCH` and `DELETE`, which SCIM needs to remove people.",
          code: { lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { organization, scim, sso, ssoSetup } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization(),\n    sso(),\n    scim(),\n    ssoSetup({ portalURL: "https://your-app.com/sso-setup", issuerHosts: ["okta.com"] }),\n  ],\n});` },
        },
        { title: "Prove the customer owns the domain", text: "The customer publishes a TXT record. Until the domain is verified, no one can sign in through it, so a stranger can't claim `acme.com`.", code: { lang: "ts", code: `const { record } = await auth.api.createSsoDomain({ body: { organizationId, domain: "acme.com" } });\n// Show record.name and record.value to the customer.\nawait auth.api.verifySsoDomain({ body: { organizationId, domain: "acme.com" } });` } },
        { title: "Hand the setup to their IT team", text: "Send a setup link instead of collecting client secrets by email. IT enters the connection details on that page themselves, and an owner approves them. See [SSO setup](/docs/plugins/sso-setup)." },
        { title: "Sign users in by email", text: "The email's domain picks the connection.", code: { lang: "ts", code: `const { data } = await authClient.signIn.sso({ email: "ada@acme.com", callbackURL: "/dashboard" });\n// data.url is the identity provider's sign-in page.` } },
      ],
    },
    { type: "h2", text: "Provider guides" },
    { type: "p", text: "Step-by-step setup for [Okta](/docs/enterprise/okta), [Microsoft Entra ID](/docs/enterprise/entra-id), [Google Workspace](/docs/enterprise/google-workspace) and [other providers](/docs/enterprise/identity-providers). Before your first enterprise deal, go through [enterprise readiness](/docs/enterprise/readiness)." },
  ],
};
