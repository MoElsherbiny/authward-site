export type PluginInfo = { name: string; slug: string; summary: string };

export const pluginCatalog: PluginInfo[] = [
  { name: "twoFactor", slug: "two-factor", summary: "Authenticator apps, email and text codes, backup codes and step-up." },
  { name: "trustedDevices", slug: "trusted-devices", summary: "Skip the code on a device that passed a check recently." },
  { name: "riskChecks", slug: "risk-checks", summary: "Score each sign-in and flag impossible travel." },
  { name: "auditLog", slug: "audit-log", summary: "A tamper-evident record of security events, with retention and SIEM export." },
  { name: "privacy", slug: "privacy", summary: "Consent records, data export and erasure for GDPR requests." },
  { name: "magicLink", slug: "magic-link", summary: "Sign in from a link sent by email." },
  { name: "emailOtp", slug: "email-otp", summary: "Sign in, verify or reset with an emailed code." },
  { name: "phoneNumber", slug: "phone-number", summary: "Sign in and reset passwords with texted codes." },
  { name: "username", slug: "username", summary: "Sign up and sign in with a username and password." },
  { name: "passkey", slug: "passkey", summary: "Passkeys for sign-in, two-factor and step-up." },
  { name: "anonymous", slug: "anonymous", summary: "Guest sessions that become real accounts." },
  { name: "lastLoginMethod", slug: "last-login-method", summary: "Show the way the user last signed in first." },
  { name: "captcha", slug: "captcha", summary: "Turnstile, hCaptcha or reCAPTCHA where bots aim." },
  { name: "haveIBeenPwned", slug: "have-i-been-pwned", summary: "Refuse passwords from known data breaches." },
  { name: "admin", slug: "admin", summary: "Roles, bans, user lists and impersonation." },
  { name: "dashboard", slug: "dashboard", summary: "An admin dashboard you mount at a route." },
  { name: "deviceAuthorization", slug: "device-authorization", summary: "Sign in CLIs and TVs with a short code." },
  { name: "oidcProvider", slug: "oidc-provider", summary: "Be the sign-in provider for other apps and agents." },
  { name: "mcpAuth", slug: "mcp-auth", summary: "Protect your API or MCP server for AI agents." },
  { name: "sso", slug: "sso", summary: "Staff sign in through their company's Okta or Entra ID." },
  { name: "ssoSetup", slug: "sso-setup", summary: "Let a customer's IT team set up SSO and SCIM, with an owner's approval." },
  { name: "saml", slug: "saml", summary: "SAML 2.0 connections for companies that need them." },
  { name: "scim", slug: "scim", summary: "IT adds and removes staff automatically, and leavers are signed out at once." },
  { name: "apiKey", slug: "api-key", summary: "Hashed, scoped, expiring keys for scripts and agents." },
  { name: "jwt", slug: "jwt", summary: "Short-lived JWTs and a JWKS for your other services." },
  { name: "clientCredentials", slug: "client-credentials", summary: "OAuth 2.0 tokens for services and jobs with no user." },
  { name: "multiSession", slug: "multi-session", summary: "Several accounts on one browser, with a quick switch." },
  { name: "oneTimeToken", slug: "one-time-token", summary: "Single-use tokens that hand a session to another app." },
  { name: "genericOAuth", slug: "oauth", summary: "Any OAuth or OpenID Connect provider, next to the 30 built into core." },
  { name: "organization", slug: "organization", summary: "Teams, members, roles, invitations and relations." },
  { name: "webhooks", slug: "webhooks", summary: "Signed auth events for your other services, with retries and replay." },
  { name: "stripe", slug: "stripe", summary: "Plans, checkout, trials, seats and entitlements." },
  { name: "openApi", slug: "open-api", summary: "An OpenAPI description of your routes for other languages." },
];

/** Names shown in the scrolling plugin rows on the landing page. */
export const marqueeRows: string[][] = [
  ["Email & password", "Two-factor", "Trusted devices", "Risk checks", "Impossible travel", "Audit log", "Admin", "API keys", "Rate limit"],
  ["OAuth", "Magic link", "Email OTP", "Phone number", "Passkey", "Captcha", "Breached passwords", "Organization", "JWT", "M2M", "Multi-session"],
];
