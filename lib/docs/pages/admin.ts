import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const admin: DocPage = {
  slug: "plugins/admin",
  title: "Admin",
  description: "List, edit, ban and sign in as users, with roles that can't escalate.",
  blocks: [
    { type: "p", text: "The `admin` plugin lets your team look after users: list, search, create and edit them, set roles, ban, set passwords, end sessions, remove accounts, and sign in as a user to help them. Every route checks a permission, refuses to act on a stronger admin, and records an `admin.*` event with the admin as the actor. For ready-made screens on top of it, add the [dashboard](/docs/plugins/dashboard)." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { admin, auditLog, twoFactor } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    twoFactor({ stepUp: true }),\n    admin({ adminUserIds: [process.env.OWNER_ID!], stepUpWithin: 300 }),\n    auditLog(),\n  ],\n});` },
        { label: "Client", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { adminClient, twoFactorClient } from "@authward/plugins/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({\n  plugins: [adminClient(), twoFactorClient()],\n});` },
      ],
    },
    updateDatabase("It adds `role`, `banned`, `banReason` and `banExpires` to `user`, and an `impersonation` table."),
    { type: "h2", text: "Your first admin" },
    {
      type: "steps",
      items: [
        { title: "Sign up as an ordinary user", text: "Copy your user id from the `user` table or from `getSession`." },
        { title: "Put the id in `adminUserIds`", text: "That user holds every permission, whatever their role." },
        { title: "Turn on two-factor for that user", text: "Risky actions need a recent second factor. See [Two-factor](/docs/plugins/two-factor#turn-it-on)." },
        { title: "Give other people a role", code: { lang: "ts", code: `await authClient.twoFactor.stepUp({ code }); // from the admin's authenticator app\nawait authClient.admin.setRole({ userId, role: "admin" });` } },
      ],
    },
    { type: "h2", text: "Look after users" },
    { type: "code", lang: "ts", code: `const { data } = await authClient.admin.listUsers({ query: { searchValue: "bob", limit: 20 } });\n// { users, total, limit, offset }\n\nawait authClient.admin.banUser({ userId, banReason: "Spam", banExpiresIn: 60 * 60 * 24 });\nawait authClient.admin.impersonateUser({ userId });\nawait authClient.admin.stopImpersonating();` },
    { type: "p", text: "The same calls exist on `auth.api`. Pass the admin's request `headers`, because the permissions of that admin are checked." },
    { type: "h2", text: "Roles and permissions" },
    { type: "p", text: "Two roles come built in: `admin` has every permission and `user` has none. Make your own with the same access helpers the organization plugin uses." },
    { type: "code", lang: "ts", code: `import { adminAccessControl, adminUserRole, admin } from "@authward/plugins";\n\nconst support = adminAccessControl.newRole({ user: ["list", "get", "ban"], session: ["list"] });\n\nadmin({ roles: { admin: adminUserRole, support, user: adminAccessControl.newRole({}) } });` },
    {
      type: "list",
      items: [
        "Anything not granted is refused with `ADMIN_PERMISSION_DENIED` (403).",
        "An admin can act only on users whose roles grant nothing the admin lacks, and can grant only roles they fully hold.",
        "`adminUserIds` are owners: they hold every permission, and only another owner can act on them.",
        "No admin can ban, remove, demote, set the password of, or impersonate themselves.",
        "`role` and the ban fields can never be set from sign-up or `/update-user`.",
      ],
    },
    { type: "h2", text: "Endpoints" },
    {
      type: "table",
      head: ["Route", "Permission"],
      rows: [
        ["`GET /admin/list-users`, `GET /admin/get-user`", "`user:list`, `user:get`"],
        ["`POST /admin/create-user`, `/admin/update-user`", "`user:create`, `user:update`"],
        ["`POST /admin/set-role`", "`user:set-role`"],
        ["`POST /admin/ban-user`, `/admin/unban-user`", "`user:ban`"],
        ["`POST /admin/set-user-password`", "`user:set-password`"],
        ["`POST /admin/remove-user`", "`user:delete`"],
        ["`GET /admin/list-user-sessions`", "`session:list`"],
        ["`POST /admin/revoke-user-session(s)`", "`session:revoke`"],
        ["`GET /admin/list-api-keys`, `POST /admin/revoke-api-key`", "`api-key:list`, `api-key:revoke`"],
        ["`POST /admin/impersonate-user`", "`user:impersonate`"],
        ["`GET /admin/permissions`", "none: what your own role allows"],
        ["`POST /admin/stop-impersonating`, `/admin/has-permission`", "none"],
      ],
    },
    { type: "p", text: "`listUsers` searches by `email` or `name`, filters by `role`, `banned` or `emailVerified`, sorts, and pages with `limit` (at most 100) and `offset`. Users come back without any secret. `adminUpdateUser` never changes the email: the user does that themselves, with a confirmation link." },
    { type: "h2", text: "Risky actions need a recent proof" },
    { type: "p", text: "Setting a role, setting a password, removing a user and impersonating need a second-factor check from the last 10 minutes. So add `twoFactor({ stepUp: true })` and have every admin turn on two-factor. Without a recent check they answer `STEP_UP_REQUIRED`. Set `stepUpWithin` to a shorter window, or to `false` to ask only for a recent sign-in, which is weaker." },
    { type: "h2", text: "Bans" },
    { type: "p", text: "`banUser` takes `banReason` and `banExpiresIn` in seconds, and ends every session of the user at once. The ban is checked in the sign-in gate, so it stops every method: password, social, passkey, magic link, codes and email verification links. After `banExpires` passes, the next sign-in works and clears the ban." },
    { type: "h2", text: "Impersonation" },
    {
      type: "list",
      items: [
        "It lasts `impersonationSessionDuration` seconds (default one hour, at most one day) and is never extended.",
        "Admins can't be impersonated unless you set `allowImpersonatingAdmins`. Banned users never can.",
        "While impersonating, every change is refused except sign-out, `stopImpersonating`, `has-permission` and choosing the open organization.",
        "`impersonationAllowedPaths` can open more routes, but never the password, email, two-factor, passkey, session or admin routes.",
        "`getSession` returns `session.impersonatedBy`, so your app can show a banner.",
        "`stopImpersonating` gives the admin a new token, so a copied impersonation cookie stops working.",
      ],
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`adminUserIds`", "none", "Owners with every permission"],
        ["`roles`", "`admin` and `user`", "Roles by name"],
        ["`defaultRole`", "`user`", "The role of a new user"],
        ["`stepUpWithin`", "`600`", "Seconds since a second-factor check, 30 to 3600, or `false`"],
        ["`impersonationSessionDuration`", "`3600`", "Seconds, from 60 to 86400"],
        ["`allowImpersonatingAdmins`", "`false`", "Let admins impersonate other admins"],
        ["`impersonationAllowedPaths`", "none", "Extra routes allowed while impersonating"],
      ],
    },
    { type: "callout", tone: "note", text: "Rate limits: 60 calls a minute on `/admin/*`, and 5 a minute on impersonation and setting a password." },
  ],
};
