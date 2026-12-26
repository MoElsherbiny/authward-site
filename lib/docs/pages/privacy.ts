import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const privacy: DocPage = {
  slug: "plugins/privacy",
  title: "Privacy",
  description: "Consent records, data export and erasure for GDPR, UK GDPR and CCPA requests.",
  blocks: [
    { type: "p", text: "The `privacy` plugin covers the requests privacy laws give your users: what they agreed to, a copy of their data, and having it removed." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { auditLog, privacy } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    auditLog(),\n    privacy({\n      consents: {\n        terms: { version: "2026-12", required: true },\n        marketing: { version: "1" },\n      },\n      inactiveUserDays: 730,\n      sendInactiveNotice: ({ user, deleteAt }) => mail.sendGoodbye(user.email, deleteAt),\n    }),\n  ],\n});` },
    { type: "callout", tone: "note", text: "List `privacy` after `auditLog`, so the audit row about a deleted account is written before its personal fields are cleared. The other order is refused at start-up." },
    updateDatabase("It adds a `consent` table and three columns on the user."),
    { type: "p", text: "Then add `privacyClient()` from `@authward/plugins/client` to your auth client, and schedule the [retention job](/docs/plugins/privacy#retention) once a day." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`consents`", "none", "What users can agree to, each with the `version` of its text and `required`."],
        ["`consentPaths`", "`[\"/sign-up/email\"]`", "Sign-up routes whose body carries `consent`."],
        ["`userModels`", "none", "Your tables that hold a user id without a foreign key, as `{ model: field }`."],
        ["`onErase`", "none", "Removes your own data about a user, inside the transaction that deletes them."],
        ["`eraseAuditLog`", "`true`", "Clear who and where from audit events when a user is removed."],
        ["`inactiveUserDays`", "off", "Days without activity after which retention warns, and then deletes, an account. 30 or more."],
        ["`sendInactiveNotice`", "needed with `inactiveUserDays`", "Emails the warning. `false` if you warn users another way."],
        ["`inactiveNoticeDays`", "`14`", "Days between the warning and the deletion."],
      ],
    },
    { type: "h2", text: "Consent" },
    { type: "code", lang: "ts", code: `await authClient.signUp.email({ name, email, password, consent: ["terms", "marketing"] });\n\nconst { data } = await authClient.privacy.consents();\nif (data && data.missing.length > 0) showConsentScreen(data.missing);\n\nawait authClient.privacy.consent({ purpose: "marketing", granted: false });` },
    { type: "p", text: "Sign-up fails with `CONSENT_REQUIRED` when a required purpose is missing. Each answer is stored with its version, time, IP address and user agent. Answers are never overwritten: a withdrawal is a new row. Change a purpose's `version` when its text changes, and users who agreed to the older text see it in `missing` again." },
    { type: "h2", text: "Data export" },
    { type: "p", text: "`GET /privacy/export` gives the signed-in user everything stored about them: the user row and every row of every table that names them. Ids and addresses of other people in those rows are left out. It needs a recent sign-in and allows 5 requests a minute. Your server can export any user, for a request that came in by email:" },
    { type: "code", lang: "ts", code: `// The signed-in user\nconst { data: mine } = await authClient.privacy.export();\n\n// Any user, on your server\nconst data = await auth.api.exportUserData({ body: { userId } });` },
    { type: "p", text: "Password hashes, tokens, secrets, keys, codes and fields marked `returned: false` are left out." },
    { type: "h2", text: "Erasure" },
    { type: "code", lang: "ts", code: `await auth.api.eraseUser({ body: { userId, mode: "delete" } });\nawait auth.api.eraseUser({ body: { userId, mode: "anonymize" } });` },
    { type: "p", text: "Both end the user's sessions at once and remove every row that names them, in one transaction. `delete` removes the user row too. `anonymize` keeps it as `Deleted user`, with an email address that can't receive mail, for records such as orders that must keep pointing at it. Audit events keep what happened, without who. The same clean-up runs when users delete their own account." },
    { type: "p", text: "Remove your own data about the user in `onErase`:" },
    { type: "code", lang: "ts", code: `privacy({\n  onErase: async ({ user, store }) => {\n    await store.deleteMany("note", [{ field: "authorId", value: user.id }]);\n  },\n});` },
    { type: "p", text: "Plugins may refuse. The organization plugin does for an organization's only owner (`LAST_OWNER`), so hand the organization over first." },
    { type: "h2", text: "Retention" },
    { type: "code", lang: "ts", filename: "scheduled.ts", code: `// Daily, from a Cron Trigger or a cron job\nawait auth.api.runPrivacyRetention({ body: {} });\n// { expiredSessions: 12, expiredVerifications: 40, scheduledDeletions: 1,\n//   inactiveUsers: ["u_7"], noticedUsers: ["u_9"], failedUsers: [], more: false }` },
    { type: "p", text: "It does everything `auth.api.purgeExpired()` does, so you need only one of the two jobs. With `inactiveUserDays` it also warns people whose account nobody uses, and deletes the account if they don't come back within `inactiveNoticeDays`. A user with a live session is never touched. Pass `{ dryRun: true }` to change nothing and see who would be warned and deleted." },
    { type: "p", text: "See [Compliance](/docs/enterprise/compliance) for how these tools map to GDPR, SOC 2 and HIPAA duties." },
  ],
};

export const compliance: DocPage = {
  slug: "enterprise/compliance",
  title: "Compliance",
  description: "How Authward features map to GDPR, SOC 2 and HIPAA duties.",
  blocks: [
    { type: "p", text: "Authward gives you controls these frameworks ask for. Compliance itself comes from how you run your product: your policies, contracts, hosting and people. This page maps each duty to the feature that helps. It is not legal advice." },
    { type: "h2", text: "GDPR and UK GDPR" },
    {
      type: "table",
      head: ["Duty", "What to use"],
      rows: [
        ["Consent (Art. 6, 7)", "`privacy({ consents })` stores each answer with its version, time, IP and user agent."],
        ["Access and portability (Art. 15, 20)", "`GET /privacy/export` for the user, `auth.api.exportUserData` for requests by email."],
        ["Erasure (Art. 17)", "`auth.api.eraseUser` with `delete` or `anonymize`."],
        ["Storage limitation (Art. 5)", "Audit log retention rules and `runPrivacyRetention` with `inactiveUserDays`."],
        ["Security of processing (Art. 32)", "Password hashing, rate limits, two-factor, passkeys, risk checks and session controls."],
        ["Breach detection (Art. 33, 34)", "The tamper-evident [audit log](/docs/plugins/audit-log) and [observability](/docs/concepts/observability) alerts."],
      ],
    },
    { type: "h2", text: "SOC 2" },
    {
      type: "table",
      head: ["Criterion", "What to use"],
      rows: [
        ["CC6.1 logical access", "Sessions with expiry, roles through `admin` and `organization`, API keys with permissions."],
        ["CC6.2, CC6.3 granting and removing access", "`scim` provisioning, admin ban and session revoke."],
        ["CC6.6 strong authentication", "`twoFactor`, `passkey` and `sso` with SAML or OIDC."],
        ["CC6.7 data in transit", "Secure, HttpOnly, SameSite cookies, trusted origins, origin checks on every request that changes something."],
        ["CC7.2 monitoring", "Audit events forwarded to your SIEM, OpenTelemetry traces and metrics, health checks."],
        ["CC7.3, CC7.4 incident response", "`revokeUserSessions`, admin ban and key rotation with `previousSecrets`."],
        ["CC8.1 change management", "Migrations you review with `npx @authward/cli generate`, and `npx @authward/cli doctor` in CI."],
      ],
    },
    { type: "h2", text: "HIPAA" },
    {
      type: "table",
      head: ["Safeguard", "What to use"],
      rows: [
        ["Unique user identification", "One account per person, and SSO for staff."],
        ["Automatic logoff", "A short `session.expiresIn` with `session.updateAge` below it, such as 15 minutes and 1 minute."],
        ["Audit controls", "`auditLog({ retentionDays: 2190 })`, six years, exported to storage you control."],
        ["Person authentication", "Two-factor or passkeys for everyone who can see health data."],
        ["Transmission security", "HTTPS only. Cookies are marked Secure when the base URL is HTTPS."],
      ],
    },
    { type: "h2", text: "Before an audit" },
    {
      type: "list",
      items: [
        "Run `auth.api.verifyAuditLog()` and keep the `checkpoint` it returns outside your database.",
        "Write down your retention periods and check that your options match them.",
        "Run `npx @authward/cli doctor` and fix every problem it reports.",
        "Ask for an outside penetration test of your app, including its sign-in flows.",
      ],
    },
  ],
};
