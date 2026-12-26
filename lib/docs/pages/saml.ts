import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const saml: DocPage = {
  slug: "plugins/saml",
  title: "SAML single sign-on",
  description: "Sign in a company's staff through any SAML 2.0 identity provider, such as Okta, Entra ID or Google Workspace.",
  blocks: [
    { type: "p", text: "Some companies only allow SAML for their apps. `saml()` adds SAML 2.0 connections next to the OpenID Connect connections of the [SSO plugin](/docs/plugins/sso). It uses the same verified domains and the same organizations, so a user signs in through their company, is created at first sign-in and joins the organization with a role from their groups. It needs both the `organization` and `sso` plugins, and a server with Node.js." },
    installTabs("@authward/saml"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { organization, sso } from "@authward/plugins";\nimport { saml } from "@authward/saml";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization(),\n    sso(),\n    saml({ assignableRoles: ["member", "admin"] }),\n  ],\n});` },
        { label: "Admin setup", lang: "ts", filename: "admin.ts", code: `// Server only: call these from your own admin screens.\n// First verify the domain with createSsoDomain and verifySsoDomain, as for SSO.\nconst parsed = await auth.api.parseSamlMetadata({ body: { xml } });\n// { idpEntityId, idpSsoUrl, idpCertificates, ... }\n\nawait auth.api.createSamlConnection({\n  body: {\n    organizationId,\n    providerId: "acme",\n    name: "Acme Okta",\n    ...parsed,\n    attributeMapping: { groups: "groups" },\n    roleMapping: { "Authward Admins": "admin" },\n  },\n});` },
        { label: "Client", lang: "ts", filename: "sign-in.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { samlClient } from "@authward/saml/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [samlClient()] });\n\nawait authClient.signIn.saml({\n  email: "ada@acme.com",\n  callbackURL: "/dashboard",\n});\n// The browser goes to the identity provider's sign-in page.` },
      ],
    },
    updateDatabase("It adds the `samlConnection` and `samlSession` tables."),
    { type: "h2", text: "Values for the identity provider" },
    {
      type: "table",
      head: ["Field at the identity provider", "Value"],
      rows: [
        ["ACS URL (Reply URL)", "`https://your-app.com/api/auth/saml/acs/acme`"],
        ["Entity ID (Audience)", "`https://your-app.com/api/auth/saml/metadata/acme`"],
        ["Name ID format", "Email address, or any persistent id"],
        ["Signing", "Sign the assertion with SHA-256"],
      ],
    },
    { type: "p", text: "Both URLs end in the connection's `providerId`. The metadata URL also serves your service provider metadata, which most identity providers can import." },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`POST /sign-in/saml`", "Start a sign-in by `email`, `organizationSlug` or `providerId`."],
        ["`POST /saml/acs/:providerId`", "Where the identity provider posts its answer."],
        ["`GET /saml/complete/:providerId`", "Finishes the sign-in in the browser that started it."],
        ["`POST /saml/logout`", "Signs out here, then at the identity provider."],
        ["`GET /saml/metadata/:providerId`", "Your service provider metadata as XML."],
        ["`createSamlConnection`, `updateSamlConnection`", "Save a connection. Server only."],
        ["`listSamlConnections`, `deleteSamlConnection`", "See or remove connections. Deleting drops the account links. Server only."],
        ["`parseSamlMetadata`", "Read an identity provider's metadata into connection fields. Server only."],
      ],
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`assignableRoles`", "`[\"member\", \"admin\"]`", "Roles a connection may map groups to"],
        ["`defaultRole`", "`member`", "Role for people whose groups map to none"],
        ["`disableSignUp`", "`false`", "Only sign in people who already have an account"],
        ["`maximumConnections`", "`5`", "Connections per organization"],
        ["`membershipLimit`", "the organization's", "Where new members stop"],
        ["`signingKeys`", "none", "Up to 3 `{ privateKey, certificate }` pairs, for signed requests and single logout"],
        ["`clockSkew`", "`60`", "Seconds of clock difference to allow, up to 300"],
        ["`maxAssertionAge`", "`600`", "Oldest answer to accept, in seconds, from 60 to 3600"],
      ],
    },
    { type: "h2", text: "Signed requests and single logout" },
    { type: "p", text: "Some providers, often ADFS and Shibboleth, accept only signed sign-in requests. Make a key and a self-signed certificate once, and give them to the plugin as `signingKeys`. The certificate is in your metadata." },
    { type: "code", lang: "bash", code: "openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj \"/CN=your-app.com\" -keyout sp.key -out sp.crt" },
    { type: "p", text: "For single logout, save the provider's logout URL on the connection as `idpSloUrl`, tell the customer yours (`https://your-app.com/api/auth/saml/slo/acme`), and sign people out with `authClient.saml.logout({ callbackURL: \"/signed-out\" })`." },
    { type: "h2", text: "How it keeps sign-ins safe" },
    {
      type: "list",
      items: [
        "The assertion itself must be signed by one of the connection's certificates. Unsigned, tampered, rewrapped, expired and wrong-audience answers are refused.",
        "SHA-1 signatures, DOCTYPEs and XML entities are refused before the XML is read.",
        "Each answer counts once. Request ids and assertion ids are kept in your database, so a copied answer fails on every server.",
        "An answer only finishes the sign-in in the browser that asked for it. Sign-ins the identity provider starts on its own are off unless you turn on `allowIdpInitiated`.",
        "Emails must be on a domain the connection's organization verified. An account someone registered in advance, without verifying the email, goes to the person the provider vouches for, and its old password, passkeys and sessions are removed first.",
        "Encrypted assertions are not supported, and are refused.",
        "The browser only sees a short error code such as `saml_invalid_response`. The reason goes to your server log.",
      ],
    },
    { type: "callout", tone: "note", text: "To rotate a certificate, add the new one next to the old one, wait until the identity provider signs with it, then remove the old one. `listSamlConnections` shows when each certificate expires. Send customers the [setup guide for their identity provider](/docs/enterprise/identity-providers)." },
  ],
};
