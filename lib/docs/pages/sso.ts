import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const sso: DocPage = {
  slug: "plugins/sso",
  title: "Enterprise SSO",
  description: "Let a company's staff sign in through their own Okta, Entra ID or Google Workspace.",
  blocks: [
    { type: "p", text: "An organization proves it owns its email domain with a DNS TXT record, then connects its OpenID Connect identity provider. Anyone on that domain signs in through it, is created at first sign-in, and joins the organization with a role mapped from their groups. `sso` needs the [organization plugin](/docs/plugins/organization). For a walk-through, see [Enterprise SSO, step by step](/docs/guides/enterprise-sso)." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { organization, sso } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization(),\n    sso({ assignableRoles: ["member", "admin"], membershipLimit: 500 }),\n  ],\n});` },
        { label: "Admin setup", lang: "ts", filename: "admin.ts", code: `// Server only: call these from your own admin screens.\nconst { record } = await auth.api.createSsoDomain({\n  body: { organizationId, domain: "acme.com" },\n});\n// Show the customer record.name and record.value to publish as TXT. Once they have:\nawait auth.api.verifySsoDomain({ body: { organizationId, domain: "acme.com" } });\n\nawait auth.api.createSsoConnection({\n  body: {\n    organizationId,\n    providerId: "acme",\n    name: "Acme Okta",\n    issuer: "https://acme.okta.com",\n    clientId: process.env.ACME_CLIENT_ID!,\n    clientSecret: process.env.ACME_CLIENT_SECRET!,\n    groupsClaim: "groups",\n    roleMapping: { "Authward Admins": "admin" },\n  },\n});` },
        { label: "Client", lang: "ts", filename: "sign-in.ts", code: `const { data, error } = await authClient.signIn.sso({\n  email: "ada@acme.com",\n  callbackURL: "/dashboard",\n});\n// data.url is the identity provider's sign-in page.` },
      ],
    },
    updateDatabase("It adds the `ssoDomain`, `ssoConnection` and `ssoSession` tables."),
    { type: "callout", tone: "warn", text: "The setup routes are server only and don't check who is asking. Call them after you have checked that the person may manage that organization." },
    { type: "p", text: "The customer registers `https://your-app.com/api/auth/sso/callback/acme` at their identity provider, ending in the connection's `providerId`." },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`createSsoDomain`, `verifySsoDomain`", "Claim a domain, then check its TXT record. Server only."],
        ["`listSsoDomains`, `deleteSsoDomain`", "See or remove an organization's domains. Server only."],
        ["`recheckSsoDomains`", "Looks verified domains up again. Run it daily. Server only."],
        ["`createSsoConnection`, `updateSsoConnection`", "Save a connection after reading the issuer's OpenID configuration. Server only."],
        ["`listSsoConnections`, `deleteSsoConnection`", "List connections without secrets, or remove one and its account links. Server only."],
        ["`POST /sign-in/sso`", "Start a sign-in by `email`, `organizationSlug` or `providerId`."],
        ["`GET /sso/callback/:providerId`", "Where the identity provider sends the user back."],
      ],
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`defaultRole`", "`member`", "Role when no group matches"],
        ["`assignableRoles`", "`[\"member\", \"admin\"]`", "The roles a connection may give"],
        ["`disableSignUp`", "`false`", "Only existing users may sign in"],
        ["`maximumConnections`", "`5`", "Connections per organization, 1 to 50"],
        ["`maximumDomains`", "`20`", "Domains per organization, 1 to 200"],
        ["`membershipLimit`", "the organization's", "Where new members stop"],
        ["`domainGracePeriod`", "`7`", "Days a domain works after its TXT record is gone, 1 to 90"],
        ["`resolveTxt`", "DNS over HTTPS", "Your own TXT lookup"],
      ],
    },
    { type: "h2", text: "Roles from groups" },
    { type: "p", text: "Set `groupsClaim` to the claim that lists the user's groups, and `roleMapping` from group to role. The first matching rule wins, then the connection's `defaultRole`. Roles follow the groups at every sign-in, but only when the connection has a mapping and the provider sent the claim. Otherwise roles set in your app stay." },
    { type: "h2", text: "Require SSO" },
    { type: "p", text: "An organization with a verified domain and a working connection can make it the only way in:" },
    { type: "code", lang: "ts", code: `await authClient.organization.update({\n  organizationId,\n  data: { settings: { requireSso: true } },\n});` },
    { type: "p", text: "Everyone on its verified domains then gets `SSO_REQUIRED` at every other sign-in method. Owners can still sign in another way, so a broken connection can be fixed, and each time is recorded. Give owners a second factor. API keys and tokens already issued keep working." },
    { type: "h2", text: "When a domain changes hands" },
    { type: "p", text: "Run this once a day from a scheduled job. When the TXT record of a domain is gone, the domain stops working after `domainGracePeriod` days, until it is verified again." },
    { type: "code", lang: "ts", code: `let result = await auth.api.recheckSsoDomains({ body: {} });\nwhile (result.more) result = await auth.api.recheckSsoDomains({ body: {} });` },
    { type: "h2", text: "How it keeps tenants apart" },
    {
      type: "list",
      items: [
        "A provider may only sign in emails on domains its own organization verified. A domain one organization verified, and still proves in DNS, can't be verified by another.",
        "An account someone registered in advance, without verifying the email, goes to the person the provider vouches for. Its password, passkeys, linked accounts and sessions are removed first.",
        "Accounts are keyed by the connection's row id. Deleting a connection or changing its issuer drops every link, so a reused id can't reach old accounts.",
        "Role mappings give only `assignableRoles`, which leaves out owner, and an owner's role is never changed.",
        "Client secrets are sealed before they are stored and never returned. PKCE, single-use state and signed ID tokens are always required.",
      ],
    },
    { type: "callout", tone: "note", text: "To add and remove staff automatically, use [SCIM provisioning](/docs/plugins/scim). To let the customer's IT team set up their own connection, add the [setup portal](/docs/plugins/sso-setup); otherwise keep the setup routes behind your own admin checks. Send customers the [setup guide for their identity provider](/docs/enterprise/identity-providers)." },
  ],
};
