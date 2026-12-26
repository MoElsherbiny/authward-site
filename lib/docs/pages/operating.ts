import type { DocPage } from "../types";

export const operatingPage: DocPage = {
  slug: "guides/operating",
  title: "Operating Authward",
  description: "Launch checklist, admin dashboard tasks, scheduled jobs, incident response and production monitoring.",
  blocks: [
    { type: "p", text: "A day-two guide for teams running Authward in production: what to verify before launch, what scheduled jobs to run, how to handle day-to-day support tasks and where to go when something goes wrong." },
    { type: "h2", text: "Before launch" },
    {
      type: "list",
      items: [
        "**Secret:** generate a 32+ character secret with `npx @authward/cli secret` and store it in your secret manager. Start-up fails on weak or placeholder secrets.",
        "**`baseURL` and HTTPS:** set `baseURL` (or `AUTH_URL`) to your exact public HTTPS origin. Email links, OAuth callbacks and `__Host-` cookies depend on it.",
        "**Client IP:** configure `advanced.ipAddressHeaders` for your host or proxy (see [Deployment and proxies](/docs/guides/deployment-and-proxies)).",
        "**Run `doctor --production`:** add `npx @authward/cli doctor --production` to CI. It exits with `1` on problems or warnings.",
        "**Background delivery:** set `advanced.waitUntil` so slow email providers never delay responses or leak account existence by timing.",
        "**Schema and storage:** run `npx @authward/cli generate` (or `migrate` with Kysely) when plugins change, and keep rate limits in the database or [shared storage](/docs/guides/shared-storage) on serverless hosts.",
        "**Admin accounts:** list owner user ids in `admin({ adminUserIds })` and require [two-factor](/docs/plugins/two-factor) for every admin.",
        "**Audit log:** enable [`auditLog`](/docs/plugins/audit-log) with a `retentionDays` that fits your compliance window and schedule `verifyAuditLog` with an external checkpoint.",
      ],
    },
    { type: "h2", text: "Day-to-day admin tasks" },
    { type: "p", text: "Mount [`@authward/dashboard`](/docs/plugins/dashboard) at an internal route such as `/auth-admin`. Every action runs through the `admin` plugin's permission checks and writes to the audit log." },
    {
      type: "table",
      head: ["Task", "Where in dashboard", "Audit event"],
      rows: [
        ["Find a user", "Users, search by email", "none"],
        ["Change a role", "User page, Access", "`admin.role-changed`"],
        ["Ban or lift a ban", "User page, Access", "`admin.user-banned`, `admin.user-unbanned`"],
        ["Sign a user out", "User page, Sessions, End or End all", "`admin.session-revoked`, `admin.sessions-revoked`"],
        ["Delete a user", "User page, Delete user (confirm email)", "`admin.user-removal-requested`, `user.deleted`"],
        ["Review activity", "Audit log, filter by event or user id", "none"],
      ],
    },
    { type: "h2", text: "Scheduled jobs" },
    { type: "p", text: "Run these from a cron job or Cloudflare Cron Trigger. Repeat calls that return `more: true` until `more` is `false`." },
    { type: "h3", text: "Once a day" },
    {
      type: "list",
      items: [
        "`auth.api.purgeExpired()` — removes accounts past their deletion grace period, expired sessions, tokens, rate-limit rows, device codes, trusted devices, SSO setup links and OIDC refresh tokens. Schedule it even without `privacy`.",
        "`auth.api.runPrivacyRetention({ body: {} })` — with the `privacy` plugin, runs everything `purgeExpired` does plus inactive-account notices and deletion. Schedule it instead of `purgeExpired`.",
        "`auth.api.exportAuditEvents({ query: { format: \"csv\", from, to, cursor } })` — archives audit events beyond `retentionDays` (up to 10,000 rows per page; repeat with `nextCursor`).",
        "`auth.api.verifyAuditLog({ query: { checkpoint } })` — verifies the audit tamper chain against the last checkpoint stored outside the database. Alert when `valid` is `false`.",
        "`auth.api.recheckSsoDomains({ body: {} })` — re-verifies DNS ownership records when using the `sso` plugin.",
        "`auth.api.syncStripe()` — reconciles subscriptions with Stripe when using `@authward/stripe`.",
      ],
    },
    { type: "h3", text: "Every minute" },
    {
      type: "list",
      items: [
        "`auth.api.processWebhookDeliveries({ body: {} })` — drains pending webhook retries promptly when using the `webhooks` plugin.",
      ],
    },
    { type: "h2", text: "Incident response quick guide" },
    { type: "p", text: "Every step-by-step recovery procedure lives in [Incident runbooks](/docs/security/runbooks)." },
    {
      type: "table",
      head: ["Incident", "Immediate action"],
      rows: [
        ["Account takeover", "Ban the user via dashboard or `auth.api.banUser`, ending all sessions and pending MFA challenges. Inspect audit events, reset password, then unban."],
        ["Compromised admin", "From another owner account, ban the admin or downgrade their role with `auth.api.setRole` and remove their id from `adminUserIds`."],
        ["Planned secret rotation", "Move old secret to `previousSecrets`, deploy, then run `npx @authward/cli reseal` until nothing depends on the old secret."],
        ["Leaked `AUTH_SECRET`", "Replace `AUTH_SECRET` immediately WITHOUT putting the leaked secret in `previousSecrets`, then run the emergency reseal runbook."],
        ["Leaked API key or OAuth client secret", "Revoke the API key or call `auth.api.rotateOAuthClientSecret` / `auth.api.rotateOidcClientSecret`."],
        ["Leaked JWT signing key", "Call `auth.api.rotateSigningKeys({ body: { revoke: true } })` and flush downstream JWKS caches."],
      ],
    },
    { type: "h2", text: "Monitoring and alerts" },
    {
      type: "list",
      items: [
        "Attach `onEvent` to alert on bursts of `sign-in.failed`, unexpected `admin.*` actions or new admin role grants.",
        "Use `logger: { format: \"json\" }` for log collectors. Passwords, tokens, codes, hashes and full emails are redacted before leaving Authward.",
        "Connect an OpenTelemetry tracer and meter via `telemetry` and point load balancer probes at `GET /api/auth/ok` and `GET /api/auth/ready`. See [Logs, traces and metrics](/docs/concepts/observability).",
      ],
    },
  ],
};
