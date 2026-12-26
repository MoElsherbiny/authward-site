import type { DocPage } from "../types";

export const onelogin: DocPage = {
  slug: "enterprise/onelogin",
  title: "OneLogin",
  description: "Sign in with OneLogin's OIDC connector and provision with its SCIM connector.",
  blocks: [
    { type: "p", text: "Add an OpenId Connect (OIDC) app, set Redirect URI's to the URI you were given, and copy the Client ID and secret from the SSO tab. The issuer is `https://<subdomain>.onelogin.com/oidc/2`." },
    { type: "p", text: "For roles, edit the Groups parameter to send a user field such as User Roles, then set `groupsClaim: \"groups\"`." },
    { type: "h2", text: "SCIM" },
    { type: "p", text: "Provisioning needs a second app: SCIM Provisioner with SAML (SCIM v2 Enterprise). Set SCIM Base URL and SCIM Bearer Token, enable the API connection, turn on provisioning, and choose Suspend for suspended users so they get `active: false`. Assign it to the same people as the sign-in app." },
  ],
};

export const jumpcloud: DocPage = {
  slug: "enterprise/jumpcloud",
  title: "JumpCloud",
  description: "Sign in and provision from one custom JumpCloud app.",
  blocks: [
    {
      type: "steps",
      items: [
        { title: "Create the app", text: "Add a Custom Application with OIDC single sign-on, and Identity Management if you want SCIM." },
        { title: "Set the URIs", text: "Set Redirect URIs to the URI you were given and Client Authentication Type to Client Secret Basic." },
        { title: "Add the claims", text: "Map `email`, and include the group attribute named `groups`. Then set `groupsClaim: \"groups\"`." },
        { title: "Turn on SCIM", text: "On Identity Management, choose SCIM 2.0 with the base URL and the `scim_…` token, test it, then bind user groups." },
      ],
    },
    { type: "p", text: "The issuer is `https://oauth.id.jumpcloud.com/`. JumpCloud shows the client secret once." },
  ],
};

export const keycloak: DocPage = {
  slug: "enterprise/keycloak",
  title: "Keycloak",
  description: "Sign in with a confidential Keycloak client.",
  blocks: [
    {
      type: "steps",
      items: [
        { title: "Create the client", text: "In your realm, create an OpenID Connect client with Client authentication on and only Standard flow." },
        { title: "Lock the redirect", text: "Set Valid redirect URIs to the exact URI you were given, with no wildcard, and PKCE to S256." },
        { title: "Send groups", text: "Add a Group Membership mapper named `groups`, with Full group path off and Add to ID token on." },
      ],
    },
    { type: "p", text: "The issuer is `https://<keycloak-host>/realms/<realm>`." },
    { type: "callout", tone: "warn", text: "Keycloak has no built-in SCIM client. Disabling a user stops new sign-ins, but remove leavers in your app too so their sessions end." },
  ],
};

export const auth0: DocPage = {
  slug: "enterprise/auth0",
  title: "Auth0",
  description: "Sign in with an Auth0 Regular Web Application.",
  blocks: [
    { type: "p", text: "Create a Regular Web Application, set Allowed Callback URLs to the URI you were given, and copy the Domain, Client ID and secret. The issuer is `https://<your-tenant>.auth0.com/`, with the trailing slash, or your custom domain." },
    { type: "p", text: "Auth0 sends groups only from an Action, under a namespaced claim:" },
    { type: "code", lang: "ts", filename: "post-login.js", code: `exports.onExecutePostLogin = async (event, api) => {\n  const roles = event.authorization?.roles ?? [];\n  api.idToken.setCustomClaim("https://your-app.com/groups", roles);\n};` },
    { type: "p", text: "Then set `groupsClaim: \"https://your-app.com/groups\"`." },
    { type: "callout", tone: "warn", text: "Auth0 has no built-in SCIM client. Blocking a user stops new sign-ins, but remove leavers in your app too so their sessions end." },
  ],
};
