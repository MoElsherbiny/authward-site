import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const ssoSetup: DocPage = {
  slug: "plugins/sso-setup",
  title: "SSO setup portal",
  description: "Let a customer's IT team set up SSO and SCIM themselves, with an owner's approval.",
  blocks: [
    { type: "p", text: "An organization admin makes a setup link and sends it to their IT team. IT opens your setup page with the link and, without an account in your app, verifies the email domain, connects the identity provider and makes a SCIM token. No connection or token they make works until an owner approves it. `ssoSetup` needs the [organization](/docs/plugins/organization) and [SSO](/docs/plugins/sso) plugins, and [SCIM](/docs/plugins/scim) for tokens. It sets up OpenID Connect connections; make [SAML](/docs/plugins/saml) ones from your own admin screens." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { organization, scim, sso, ssoSetup } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization(),\n    sso(),\n    scim(),\n    ssoSetup({\n      portalURL: "https://your-app.com/sso-setup",\n      issuerHosts: ["okta.com"],\n    }),\n  ],\n});` },
        { label: "Setup page", lang: "ts", filename: "sso-setup.ts", code: `// The link looks like https://your-app.com/sso-setup#token=agsetup_...\nconst token = new URLSearchParams(location.hash.slice(1)).get("token");\n\nconst state = await fetch("/api/auth/sso-setup/portal", {\n  headers: { authorization: \`Bearer \${token}\` },\n}).then((response) => response.json());\n// state.redirectURIBase, state.scimBaseURL, state.domains, state.connections` },
      ],
    },
    updateDatabase("It adds an `ssoSetupLink` table."),
    { type: "p", text: "You build the setup page yourself, with the portal routes below." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`portalURL`", "none", "Your setup page. When set, new links come back with a ready URL"],
        ["`issuerHosts`", "any public host", "Identity provider hosts a connection may use, with their subdomains"],
        ["`adminRoles`", "`[\"owner\", \"admin\"]`", "Roles that may make, list and revoke links"],
        ["`approverRoles`", "`[\"owner\"]`", "Roles that may approve. A new connection can sign in as anyone on the organization's domains, so think twice before you add one"],
        ["`linkLifetime`", "3 days", "Seconds a link works, from 1 hour to 14 days"],
      ],
    },
    { type: "h2", text: "How it works" },
    {
      type: "steps",
      items: [
        { title: "An admin makes a link", text: "`POST /sso-setup/links` returns the link once. Only its hash is stored, and an organization can have 3 live links." },
        { title: "IT prepares everything", text: "They claim and verify the domain, add the connection and make SCIM tokens. Connections start switched off and tokens start expired." },
        { title: "IT finishes", text: "`POST /sso-setup/portal/finish` stops the link. The work waits for review." },
        { title: "An owner approves", text: "`POST /sso-setup/links/approve` switches the connections on and gives the tokens their real expiry. It answers `SSO_SETUP_NOT_FINISHED` while the link still works, so nobody can swap the setup after the review." },
      ],
    },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`/sso-setup/links` (POST, GET)", "Make or list links. Admins only."],
        ["`/sso-setup/links/approve`, `/revoke`", "Switch on what a link made, or stop the link."],
        ["`GET /sso-setup/portal`", "The organization, domains, connections, redirect URI and SCIM URL."],
        ["`/sso-setup/portal/domains`, `/domains/verify`", "Claim a domain and check its TXT record."],
        ["`/sso-setup/portal/connections`, `/update`", "Add a connection, or change one this link made."],
        ["`/sso-setup/portal/scim-tokens`", "Make a SCIM token, shown once, expired until approval."],
        ["`/sso-setup/portal/finish`", "Stop the link."],
      ],
    },
    { type: "h2", text: "Why a leaked link can't hurt you" },
    {
      type: "list",
      items: [
        "Two people: IT prepares, an owner approves. No connection or token IT makes works on its own.",
        "The portal can't delete anything, switch a connection on, or change a connection it didn't make.",
        "The organization comes from the link, so an `organizationId` in the body is ignored.",
        "Links are random, stored as hashes, expire, can be revoked or finished, and stop when their admin loses the admin role.",
        "Issuers must be public `https` hosts, so the server never fetches `localhost` or an IP address. `issuerHosts` narrows it further.",
        "Answers are never cached, the token stays out of logs, and every step is an audit event.",
      ],
    },
  ],
};
