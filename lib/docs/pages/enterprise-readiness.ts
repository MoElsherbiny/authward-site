import type { DocPage } from "../types";

export const enterpriseReadiness: DocPage = {
  slug: "enterprise/readiness",
  title: "Enterprise readiness",
  description: "What large customers' security reviews ask, and the Authward piece that answers it.",
  blocks: [
    { type: "p", text: "Work through this list before your first enterprise deal, and again before each yearly review." },
    {
      type: "table",
      head: ["They ask about", "What answers it", "How to check"],
      rows: [
        ["Single sign-on", "`organization()` and `sso()`", "A test user signs in through the customer's provider."],
        ["Only their domain", "Domain verification", "An email on another domain gets `sso_email_not_allowed`."],
        ["No way around SSO", "The `requireSso` setting", "A password sign-in on their domain gets `SSO_REQUIRED`."],
        ["Two-factor", "`twoFactor()`, `passkey()`", "Every admin has a second factor."],
        ["Brute force", "Rate limits, `haveIBeenPwned()`", "`advanced.ipAddressHeaders` names your host's IP header."],
        ["Provisioning", "`scim()`", "The auth route accepts `PUT`, `PATCH` and `DELETE`, and a user IT adds appears in the right organization."],
        ["Deprovisioning", "`scim()`", "A deactivated user's sessions end and sign-in gives `SIGN_IN_BLOCKED`."],
        ["Roles from the directory", "`roleMapping`, `groupRoles`", "No mapping can make someone an owner."],
        ["Session length", "`session.expiresIn`, `updateAge`", "Matches their policy, often 8 to 24 hours."],
        ["Audit trail", "`auditLog({ retentionDays })`", "Sign-ins, role, SSO and SCIM changes appear and export as CSV."],
        ["Secret handling", "Sealed client secrets, hashed SCIM tokens", "You can say how each one is rotated."],
        ["How it is protected", "The [threat model](/docs/concepts/security)", "You can share it on request."],
      ],
    },
    { type: "h2", text: "Rotating customer secrets" },
    {
      type: "list",
      items: [
        "SSO client secret: the customer makes a new one, you save it with `updateSsoConnection`, then they delete the old one.",
        "SCIM token: make a new one with `createScimToken`, have them paste it, then stop the old one with `deleteScimToken`.",
        "Remind customers before tokens expire. They last 365 days unless you set `tokenLifetime`.",
      ],
    },
    { type: "callout", tone: "note", text: "Connections use OpenID Connect, or SAML with the [`saml` plugin](/docs/plugins/saml). To let their IT team set up SSO and SCIM themselves, add the [setup portal](/docs/plugins/sso-setup)." },
  ],
};
