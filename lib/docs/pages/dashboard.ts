import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const dashboard: DocPage = {
  slug: "plugins/dashboard",
  title: "Admin dashboard",
  description: "A dashboard for users, sessions, organizations, SSO, API keys, webhooks and the audit log, mounted at a route you choose.",
  blocks: [
    { type: "p", text: "`@authward/dashboard` gives your team one place to look after users. It renders plain HTML from your own server, at a route you choose, and every change goes through the `admin` plugin, so the same permissions, checks and audit events apply as in your own code. It needs the [admin](/docs/plugins/admin) and [two-factor](/docs/plugins/two-factor) plugins. First make yourself an admin, as in [Your first admin](/docs/plugins/admin#your-first-admin)." },
    installTabs("@authward/dashboard"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { createDashboard } from "@authward/dashboard";\nimport { admin, auditLog, twoFactor } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    twoFactor({ stepUp: true }),\n    admin({ adminUserIds: [process.env.OWNER_ID!] }),\n    auditLog(),\n  ],\n});\n\nexport const dashboard = createDashboard(auth, {\n  basePath: "/auth-admin",\n  signInURL: "/sign-in",\n});` },
        { label: "Hono", lang: "ts", filename: "server.ts", code: `app.all("/auth-admin", (c) => dashboard.handler(c.req.raw));\napp.all("/auth-admin/*", (c) => dashboard.handler(c.req.raw));` },
        { label: "Next.js", lang: "ts", filename: "app/auth-admin/[[...path]]/route.ts", code: `import { dashboard } from "../../../lib/dashboard"; // where you call createDashboard\n\nexport const GET = dashboard.handler;\nexport const POST = dashboard.handler;` },
      ],
    },
    { type: "h2", text: "What it shows" },
    {
      type: "table",
      head: ["Tab", "What you can do"],
      rows: [
        ["Overview", "Counts of users, banned users, sessions and recent audit events."],
        ["Users", "Search and filter, then open a user to change their role, ban or unban them, end their sessions or remove them."],
        ["Sessions", "Every session with its device and last activity, and a button to end it."],
        ["Organizations", "Organizations and their members, when the `organization` plugin is on."],
        ["SSO", "OpenID Connect and SAML connections, when `sso` or `saml` is on."],
        ["API keys", "Key names, owners, scopes and expiry. The key itself is never shown."],
        ["Webhooks", "Endpoints and deliveries, and a button to send one again, when the `webhooks` plugin is on."],
        ["Audit log", "Every event, filtered by type or user, with a check of the signatures and a CSV export, when the `auditLog` plugin is on."],
      ],
    },
    { type: "p", text: "A role sees only the tabs its permissions cover. The built-in `admin` role has them all. For a role of your own, grant `organization:list`, `sso:list`, `api-key:list`, `webhook:list` or `audit-log:read` with the [admin plugin](/docs/plugins/admin#roles-and-permissions)." },
    { type: "h2", text: "Who gets in" },
    {
      type: "list",
      items: [
        "A signed-out visitor gets a sign-in page that sends them to `signInURL`.",
        "A signed-in user without admin permissions gets a 403.",
        "An admin must have two-factor turned on, and must enter a fresh code (step-up) before they can see or change anything. `stepUpWithin` sets how long that lasts.",
      ],
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`basePath`", "`/auth-admin`", "Where the dashboard lives. No trailing `/`"],
        ["`title`", "`appName`", "Shown in the top bar"],
        ["`stepUpWithin`", "`900`", "Seconds since the admin's second factor, 60 to 3600. `false` turns the check off, for a local demo only"],
        ["`signInURL`", "`/`", "Where the Sign in button goes"],
        ["`afterSignOutURL`", "`/`", "Where Sign out sends the admin"],
        ["`maxBodySize`", "1 MB", "The largest form it reads, in bytes"],
      ],
    },
    { type: "h2", text: "Security" },
    {
      type: "list",
      items: [
        "Every form checks the Origin header and a token tied to the session, so another site can't submit it.",
        "Pages run no scripts. A strict Content-Security-Policy, `X-Frame-Options: DENY` and `no-store` caching come on every response.",
        "All output is escaped, only known fields are read from forms, messages come from a fixed list, and redirects stay on your site.",
        "Removing a user needs their email typed again. Admins can't ban, demote or remove themselves.",
        "Each action records an `admin.*` audit event with the admin as the actor.",
      ],
    },
    { type: "callout", tone: "note", text: "To try it, run `pnpm --dir examples/hono-app demo` in the library's repository. It fills the dashboard with sample data." },
  ],
};
