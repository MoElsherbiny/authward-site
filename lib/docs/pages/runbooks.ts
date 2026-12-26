import { site } from "@/lib/site";
import type { DocPage } from "../types";

export const runbooksPage: DocPage = {
  slug: "security/runbooks",
  title: "Incident runbooks",
  description: "Step-by-step response procedures for secret rotation, key compromise, account takeover, mass revocation and audit-chain checks.",
  blocks: [
    { type: "p", text: "Operational steps to follow during a planned secret rotation or a live security incident. Rehearse these procedures on staging accounts before you need them. Most `auth.api` calls below are server-only and run from your backend or an operator script." },
    {
      type: "table",
      head: ["Scenario", "Jump to"],
      rows: [
        ["Planned `AUTH_SECRET` rotation", "[Planned rotation](/docs/security/runbooks#planned-rotation-zero-downtime)"],
        ["Confirmed `AUTH_SECRET` leak", "[Emergency rotation](/docs/security/runbooks#emergency-rotation-leaked-secret)"],
        ["Leaked JWT signing key", "[JWKS key compromise](/docs/security/runbooks#jwks-key-compromise)"],
        ["Leaked API key, OAuth, SAML, SCIM or webhook secret", "[Credential containment](/docs/security/runbooks#credential-containment)"],
        ["Account takeover or mass sign-out", "[Account takeover and mass revocation](/docs/security/runbooks#account-takeover-and-mass-revocation)"],
        ["Suspected audit-log tampering", "[Audit-log tamper verification](/docs/security/runbooks#audit-log-tamper-verification)"],
      ],
    },
    { type: "h2", text: "Planned rotation (zero downtime)" },
    {
      type: "steps",
      items: [
        { title: "Generate a fresh secret", code: { lang: "bash", code: "npx @authward/cli secret" } },
        { title: "Deploy both secrets", text: "Set `AUTH_SECRET` to the new value and `AUTH_PREVIOUS_SECRETS` (or `previousSecrets`) to the old value. New cookies, sealed rows and audit signatures use the new secret while existing ones continue to verify." },
        { title: "Re-encrypt stored secrets", text: "Waiting alone does not re-encrypt rows for users who stay offline. Run `reseal` with the same environment as the app (or call `auth.api.resealSecrets({ body: {} })` on Cloudflare Workers):", code: { lang: "bash", code: "npx @authward/cli reseal --preview\nnpx @authward/cli reseal" } },
        { title: "Handle hashes that cannot be moved", text: "Two-factor backup codes minted with the old secret stop verifying once it is removed, so ask affected users to regenerate them. Audit rows signed with the old secret need it for `verifyAuditLog`, so archive or wait out retention first." },
        { title: "Retire the old secret", text: "Once `reseal --preview` exits with `0` and `session.maxLifetime` (default 30 days) has passed, remove the old secret from `AUTH_PREVIOUS_SECRETS` and redeploy." },
      ],
    },
    { type: "h2", text: "Emergency rotation (leaked secret)" },
    { type: "callout", tone: "warn", text: "A secret in `previousSecrets` is still trusted to sign cookies. Never put a leaked `AUTH_SECRET` in `previousSecrets` on your live servers." },
    {
      type: "steps",
      items: [
        { title: "Deploy a new AUTH_SECRET alone", text: "Omit `AUTH_PREVIOUS_SECRETS`. Every cookie signed with the leaked secret becomes invalid immediately. Until step 2 finishes, TOTP apps, SSO client secrets and webhooks cannot decrypt stored values." },
        { title: "Reseal offline from a non-serving process", text: "Give the leaked secret only to a one-off job or operator shell so live servers never accept it:", code: { lang: "bash", code: "AUTH_SECRET=\"$NEW_SECRET\" AUTH_PREVIOUS_SECRETS=\"$LEAKED_SECRET\" npx @authward/cli reseal --yes" } },
        { title: "Rotate downstream secrets if the database leaked too", text: "Tell two-factor users to regenerate backup codes. If database contents may also have leaked, re-enroll authenticator apps, rotate provider, SSO and webhook secrets, and call `auth.api.rotateSigningKeys({ body: { revoke: true } })`." },
        { title: "Audit and re-checkpoint", text: "Export pre-incident audit rows, review `admin.*`, `api-key.*` and `sign-in.*` events, and store a fresh checkpoint." },
      ],
    },
    { type: "h2", text: "JWKS key compromise" },
    { type: "p", text: "`@authward/jwt` rotates keys automatically every `rotateEvery` (30 days) and keeps retired public keys in `GET /jwks` for `gracePeriod` (1 day). In a compromise:" },
    {
      type: "list",
      ordered: true,
      items: [
        "Snapshot the `jwks` table offline if you need forensic evidence.",
        "Call `auth.api.rotateSigningKeys({ body: { revoke: true } })`. It deletes every existing signing key and creates a new one.",
        "Flush or restart JWKS caches on downstream resource servers and API gateways (`GET /jwks` caches for 5 minutes by default).",
        "Already-issued JWTs stay valid on downstream services until `exp` (default 15 minutes) or until the old `kid` leaves their cache.",
      ],
    },
    { type: "h2", text: "Credential containment" },
    {
      type: "table",
      head: ["Compromised credential", "Immediate containment", "Follow-up"],
      rows: [
        ["User API key", "Admin revokes via `POST /admin/revoke-api-key`, or owner deletes/rotates (`/api-key/delete` or `/api-key/rotate`).", "Audit `api-key.*` events and downstream API logs."],
        ["M2M OAuth client secret", "Call `auth.api.rotateOAuthClientSecret({ body: { clientId } })` or `auth.api.deleteOAuthClient`.", "M2M tokens (`client+jwt`, default 5 min) expire quickly."],
        ["OIDC client secret", "Call `auth.api.rotateOidcClientSecret({ body: { clientId } })` (stops old secret immediately without `overlap`).", "Review `oidc.token-issued`; disable with `auth.api.updateOidcClient`."],
        ["SCIM directory token", "Call `auth.api.deleteScimToken({ body: { organizationId, tokenId } })` and issue a replacement with `auth.api.createScimToken`.", "Inspect `scim.*` events for unauthorized changes."],
        ["Enterprise SSO / SAML", "Disable via `auth.api.updateSsoConnection` (`enabled: false`) or `auth.api.deleteSsoConnection`; rotate cert/secret in the IdP.", "Check `auth.api.listSsoDomains` and recent `sso.*` / `saml.*` sign-ins."],
        ["Social OAuth client secret", "Rotate the secret in the provider console, update your env var and redeploy.", "Audit newly linked accounts during the exposure window."],
        ["Webhook signing secret", "Call `auth.api.rotateWebhookSecret({ body: { endpointId } })` and update the receiver.", "Check `auth.api.listWebhookDeliveries` for unexpected calls."],
      ],
    },
    { type: "h2", text: "Account takeover and mass revocation" },
    { type: "h3", text: "Single user compromise" },
    {
      type: "list",
      ordered: true,
      items: [
        "Ban the user via the dashboard or `auth.api.banUser`. This revokes all active sessions, deletes pending MFA challenges and blocks their API keys.",
        "Inspect activity with `auth.api.queryAuditEvents({ query: { userId } })` to spot attacker IPs, new passkeys, linked providers or minted API keys.",
        "Reset the password, remove unauthorized credentials and trusted devices, then unban once the owner regains control.",
      ],
    },
    { type: "h3", text: "Compromised admin account" },
    { type: "p", text: "From another owner account in `adminUserIds`, ban the compromised admin or downgrade them to `user` via `auth.api.setRole`. Audit every action via `auth.api.queryAuditEvents({ query: { actorId } })` and undo unauthorized changes." },
    { type: "h3", text: "Mass session revocation" },
    {
      type: "list",
      ordered: true,
      items: [
        "If `session.cookieCache` is enabled, disable it and deploy so cached cookies cannot continue working for `maxAge`.",
        "For specific users, call `auth.api.revokeUserSessions` per affected user. To sign everyone out globally, empty the `session` table and clear `authward:session*` keys in `secondaryStorage`. Do not rotate `AUTH_SECRET` solely for mass sign-out unless the secret itself leaked.",
      ],
    },
    { type: "h2", text: "Audit-log tamper verification" },
    { type: "p", text: "Every `auditEvent` row is HMAC-signed and hash-chained to the previous row. Verify on a daily schedule and store `report.checkpoint` in write-once external storage or a SIEM:" },
    {
      type: "code",
      lang: "ts",
      code: `const report = await auth.api.verifyAuditLog({
  query: { checkpoint: lastCheckpoint },
});
// { valid: true, checked: 1840, erased: 3, problems: [], checkpoint: "..." }

// Export forensic evidence (repeat with cursor: part.nextCursor until null)
const part = await auth.api.exportAuditEvents({
  query: { format: "ndjson" },
});`,
    },
    { type: "p", text: "When `report.valid` is `false`, `problems` names the exact failure: `edited`, `missing-previous`, `unsigned`, `duplicate`, `missing-newest`, `heads-missing` or `missing-checkpoint`. Rows anonymized for GDPR retain chain validity and appear in `report.erased`." },
    { type: "callout", tone: "note", text: `Found a vulnerability in Authward itself? Report it privately via GitHub advisories or email ${site.securityEmail} — never in a public issue.` },
  ],
};
