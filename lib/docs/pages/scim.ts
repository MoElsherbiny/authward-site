import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const scim: DocPage = {
  slug: "plugins/scim",
  title: "SCIM provisioning",
  description: "Let a company's IT team add and remove staff automatically from Okta, Entra ID, OneLogin or JumpCloud.",
  blocks: [
    { type: "p", text: "SCIM is the standard that directories use to manage accounts in other apps. With it, the company's identity provider creates, updates, turns off and deletes its users in your app. A user turned off in the directory is signed out everywhere at once, and every sign-in method refuses them. `scim` needs the [organization](/docs/plugins/organization) and [SSO](/docs/plugins/sso) plugins." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { organization, scim, sso } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization(),\n    sso(),\n    scim({ defaultRole: "member", membershipLimit: 500 }),\n  ],\n});` },
        { label: "Admin setup", lang: "ts", filename: "admin.ts", code: `// Server only: call it from your own admin screens.\nconst { token } = await auth.api.createScimToken({\n  body: { organizationId, name: "Okta" },\n});\n// Show the token once. Only its hash is stored.\n// The customer pastes it with this base URL:\n// https://your-app.com/api/auth/scim/v2` },
      ],
    },
    updateDatabase("It adds the `scimToken`, `scimUser`, `scimGroup` and `scimGroupMember` tables."),
    { type: "callout", tone: "warn", text: "Directories update and remove people with `PUT`, `PATCH` and `DELETE`, so mount those methods on the auth route too. With only `GET` and `POST`, turning off someone who left is answered with 405, and their access stays. In Next.js and SolidStart export all the handlers, and in Hono use `app.all`." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`defaultRole`", "`member`", "Role for users the directory adds. Never `owner`"],
        ["`groupRoles`", "none", "Organization roles for directory groups, by name"],
        ["`membershipLimit`", "the organization's", "Most members an organization may have"],
        ["`allowEmailChange`", "`false`", "Lets the directory change a user's email"],
        ["`revokeCredentialsOnRemove`", "`false`", "Removes every way in as soon as a user is deleted"],
        ["`maximumTokens`", "`3`", "Most tokens per organization"],
        ["`tokenLifetime`", "365 days", "How long a token lasts, in seconds"],
      ],
    },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`createScimToken`, `listScimTokens`, `deleteScimToken`", "Make, list or stop an organization's tokens. Server only."],
        ["`GET /scim/v2/Users`", "List users, with `eq` filters on userName, externalId and email, and paging."],
        ["`POST /scim/v2/Users`", "Create a user, or link an existing account whose email is verified."],
        ["`GET`, `PUT`, `PATCH /scim/v2/Users/:id`", "Read, replace or change a user, as Okta and Entra ID send it."],
        ["`DELETE /scim/v2/Users/:id`", "Remove the user from the organization and block them."],
        ["`/scim/v2/Groups` routes", "List, create, read, replace, patch and delete groups."],
        ["`ServiceProviderConfig`, `ResourceTypes`, `Schemas`", "Tell the identity provider what is supported."],
      ],
    },
    { type: "h2", text: "Roles from groups" },
    { type: "p", text: "Map directory groups to organization roles with `groupRoles`, such as `scim({ groupRoles: { \"Acme Admins\": \"admin\" } })`. When IT adds someone to a group or takes them out, their role changes at once. Someone in several mapped groups gets the role listed first, and someone in none gets `defaultRole`. Owners are never changed." },
    { type: "h2", text: "How it keeps tenants apart" },
    {
      type: "list",
      items: [
        "Each token belongs to one organization, expires, and is stored only as a hash. Every bad token gets the same answer.",
        "Every lookup is scoped to the token's organization, so another company's user answers as if it didn't exist.",
        "New users need an email on a domain the organization verified, and only verified accounts are ever linked.",
        "The directory can't make anyone an owner, and deleting an owner keeps their membership.",
        "A group's members must be users of the same organization's directory, so a group can't pull anyone else in.",
        "Email changes are off unless you turn on `allowEmailChange`, so a stolen token can't move an account to another mailbox.",
      ],
    },
    { type: "h2", text: "Leavers and people who come back" },
    { type: "p", text: "A deleted user stays blocked. When the same email comes back with the same `externalId`, it is the same person and everything works as before. With another id, it may be a new person with a recycled address, so the old password, passkeys, linked accounts, API keys and sessions are removed first." },
    { type: "callout", tone: "note", text: "Not supported: bulk requests, sorting, ETags and password changes. `ServiceProviderConfig` says so, and identity providers fall back to one request at a time. Google Workspace offers no SCIM to custom apps." },
    { type: "p", text: "Send customers the [setup guide for their identity provider](/docs/enterprise/identity-providers)." },
  ],
};
