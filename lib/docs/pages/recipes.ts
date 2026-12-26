import type { DocPage } from "../types";

export const b2bSaas: DocPage = {
  slug: "guides/b2b-saas",
  title: "B2B SaaS",
  description: "Workspaces, invitations, roles, security settings per customer and an audit trail, end to end.",
  blocks: [
    { type: "p", text: "A typical business app has customers that are companies. Each one gets a workspace with members, roles and its own security rules, and admins need to see who did what. This guide puts the pieces together." },
    {
      type: "steps",
      items: [
        {
          title: "Turn on organizations with your own roles",
          text: "Define the permissions your product has, then the roles that grant them. Your list replaces the built-in roles, so name everything a role should do.",
          code: { lang: "ts", filename: "lib/permissions.ts", code: `import { createAccessControl, defaultStatements } from "@authward/plugins/client";\n\nexport const ac = createAccessControl({ ...defaultStatements, project: ["create", "update", "delete"], billing: ["view", "manage"] });\n\nexport const roles = {\n  owner: ac.newRole({ ...defaultStatements, project: ["create", "update", "delete"], billing: ["view", "manage"] }),\n  admin: ac.newRole({\n    member: ["create", "update", "delete"],\n    invitation: ["create", "cancel"],\n    project: ["create", "update"],\n    billing: ["view"],\n  }),\n  member: ac.newRole({ project: ["create"] }),\n};` },
        },
        {
          title: "Add the plugins",
          text: "Invitations go out by email, and every sign-in, role change and removal is written to the audit log.",
          code: { lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { auditLog, invitationEmail, organization } from "@authward/plugins";\nimport { mailer } from "./mailer"; // your own email function\nimport { ac, roles } from "./permissions";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    organization({\n      accessControl: ac,\n      roles,\n      sendInvitationEmail: async (data) => {\n        const { subject, text, html } = invitationEmail(data, { appName: "Acme" });\n        await mailer.send({ to: data.email, subject, text, html });\n      },\n    }),\n    auditLog(),\n  ],\n});` },
        },
        { title: "Update your database", text: "With Drizzle or Prisma, `generate` writes the schema and you run your usual migration. With Kysely, use `migrate`.", code: { lang: "bash", code: "npx @authward/cli generate" } },
        {
          title: "Create the workspace at sign-up",
          text: "Add `organizationClient()` from `@authward/plugins/client` to your client first. Creating an organization also opens it.",
          code: { lang: "ts", code: `await authClient.organization.create({ name: "Acme", slug: "acme" });\nawait authClient.organization.inviteMember({ email: "bob@acme.com", role: "admin" });` },
        },
        {
          title: "Keep every row apart",
          text: "Give each of your tables an `organizationId`, and read it from the session on the server, never from the request.",
          code: { lang: "ts", code: `const member = await auth.api.getActiveMember({ headers: request.headers });\nconst projects = await db.project.findMany({ where: { organizationId: member.organizationId } });` },
        },
        {
          title: "Check permissions on the server",
          text: "Check in the route that does the work, not only in the UI. The active organization comes from the session.",
          code: { lang: "ts", code: `const { success } = await auth.api.hasPermission({\n  headers: request.headers,\n  body: { permission: { project: ["delete"] } },\n});\nif (!success) return new Response("Forbidden", { status: 403 });` },
        },
        {
          title: "Let each customer set its own rules",
          text: "Settings such as required two-factor, an IP allow list and a shorter session are set from your server, or by the organization's owners and admins with `organization.update`.",
          code: { lang: "ts", code: `await auth.api.setOrganizationSettings({\n  body: {\n    organizationId,\n    settings: { requireTwoFactor: true, ipAllowList: ["10.0.0.0/8"], maxSessionAge: 43200 },\n    autoJoinDomain: "acme.com",\n  },\n});` },
        },
      ],
    },
    { type: "h2", text: "The screens" },
    { type: "p", text: "`<OrganizationSwitcher />`, `<CreateOrganization />`, `<OrganizationMembers />` and `<AcceptInvitation />` cover the workspace screens in every UI package. The invitation email links to `/accept-invitation`, so put `<AcceptInvitation />` there. See [UI components](/docs/ui/components)." },
    { type: "h2", text: "When customers grow" },
    { type: "list", items: ["Bigger customers ask for single sign-on: see [enterprise SSO](/docs/guides/enterprise-sso).", "Their own scripts need [API keys](/docs/guides/api-keys).", "Their security team asks for the audit trail: export it with `auth.api.exportAuditEvents`, as [the audit log](/docs/plugins/audit-log) shows."] },
  ],
};

export const mobileApp: DocPage = {
  slug: "guides/mobile",
  title: "Mobile apps",
  description: "Sign in from a React Native or Expo app with the system browser, secure storage and an optional biometric lock.",
  blocks: [
    { type: "p", text: "A mobile app can't rely on browser cookies, so it carries the session as a bearer token kept in the device's secure storage. Provider sign-in happens in the system browser, never in a web view, and comes back to the app with a one-time code protected by PKCE." },
    {
      type: "steps",
      items: [
        { title: "Allow bearer sessions and the app's return address", code: { lang: "ts", filename: "server/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { expo } from "@authward/expo/server";\n\nexport const auth = createAuth({\n  // ...\n  session: { bearer: true },\n  plugins: [expo({ schemes: ["myapp"] })],\n});` } },
        { title: "Install the client and the native modules", text: "Run this in the app.", code: { lang: "bash", code: "npx expo install @authward/expo @authward/client\nnpx expo install expo-secure-store expo-web-browser expo-crypto" } },
        { title: "Create the client", code: { lang: "ts", filename: "lib/auth.ts", code: `import { expoCrypto, secureStoreTokens } from "@authward/expo";\nimport { createExpoClient } from "@authward/expo/react";\nimport * as Crypto from "expo-crypto";\nimport * as SecureStore from "expo-secure-store";\nimport * as WebBrowser from "expo-web-browser";\nimport { AppState } from "react-native";\nimport type { auth } from "../server/auth"; // type-only\n\nexport const authClient = createExpoClient<typeof auth>({\n  baseURL: "https://api.example.com",\n  tokens: secureStoreTokens(SecureStore),\n  callbackURL: "myapp://auth/callback",\n  browser: WebBrowser,\n  crypto: expoCrypto(Crypto),\n  appState: AppState,\n});` } },
        { title: "Sign in", code: { lang: "ts", code: `await authClient.signIn.email({ email, password });\n\nconst { error } = await authClient.expo.signInSocial("github");\nif (error?.code === "SIGN_IN_CANCELLED") return;` } },
      ],
    },
    { type: "callout", tone: "note", text: "Use a universal link such as `https://example.com/auth/callback` as the return address when you can. Another app can register the same custom scheme, and a universal link stops it from ever receiving the code." },
    { type: "h2", text: "Next steps" },
    { type: "list", items: ["Lock the app behind Face ID or a fingerprint with `createBiometricLock`, as [Expo](/docs/integrations/expo) shows.", "Use the native screens from `@authward/native-ui`.", "For desktop apps, see [Desktop](/docs/integrations/desktop)."] },
  ],
};
