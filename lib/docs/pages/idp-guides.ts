import type { DocPage } from "../types";

export const idpOverview: DocPage = {
  slug: "enterprise/identity-providers",
  title: "Identity provider setup",
  description: "What to send a customer's IT team so they can connect SSO and SCIM.",
  blocks: [
    { type: "p", text: "Each guide in this section is for your customer's IT team. It says what to create in their identity provider, which values to send back, and how to check it works. Providers rename their screens often, so look for each field by name if a menu has moved. Settings such as `groupsClaim` and `roleMapping` are for you, the developer: they go in the [SSO connection](/docs/plugins/sso)." },
    {
      type: "table",
      head: ["Provider", "OpenID Connect", "SAML", "SCIM", "Roles from groups"],
      rows: [
        ["[Okta](/docs/enterprise/okta)", "Yes", "Yes", "Yes", "Group names"],
        ["[Microsoft Entra ID](/docs/enterprise/entra-id)", "Yes", "Yes", "Yes", "Group IDs, or app roles"],
        ["[Google Workspace](/docs/enterprise/google-workspace)", "Yes", "Yes", "No", "With SAML only"],
        ["[OneLogin](/docs/enterprise/onelogin)", "Yes", "Yes", "Yes, separate app", "Group names"],
        ["[JumpCloud](/docs/enterprise/jumpcloud)", "Yes", "Yes", "Yes", "Group names"],
        ["[Keycloak](/docs/enterprise/keycloak)", "Yes", "Yes", "No built-in SCIM", "Group names"],
        ["[Auth0](/docs/enterprise/auth0)", "Yes", "Yes", "No built-in SCIM", "Names, from an Action"],
      ],
    },
    { type: "h2", text: "Values you exchange" },
    {
      type: "table",
      head: ["You send", "They send"],
      rows: [
        ["Redirect URI, such as `https://your-app.com/api/auth/sso/callback/acme`", "Issuer URL"],
        ["SCIM base URL: `https://your-app.com/api/auth/scim/v2`", "Client ID"],
        ["The `scim_…` token from `createScimToken`, shown once", "Client secret, over a secure channel"],
        ["The DNS TXT record from `createSsoDomain`", "Group names to map to roles"],
      ],
    },
    { type: "p", text: "For SAML, send these two instead of the redirect URI: the ACS URL `https://your-app.com/api/auth/saml/acs/acme` and the entity ID `https://your-app.com/api/auth/saml/metadata/acme`. They send back their metadata XML, which you read with `parseSamlMetadata`. The steps are written out for Okta, Entra ID and Google Workspace. Other providers take the same two values." },
    { type: "h2", text: "The order that works" },
    {
      type: "steps",
      items: [
        { title: "Verify the domain", text: "Nothing signs in until the customer's TXT record checks out." },
        { title: "Create the connection", text: "Use their issuer, client ID and secret with `createSsoConnection`." },
        { title: "Sign in one test user", text: "Check they land in the right organization with the right role." },
        { title: "Turn on SCIM", text: "If their provider supports it, push a test user and a test group. Your auth route must accept `PUT`, `PATCH` and `DELETE`, or removing people fails." },
        { title: "Deactivate the test user", text: "Check their sessions end and every sign-in is refused. Security teams ask about this most." },
      ],
    },
    { type: "h2", text: "When a sign-in fails" },
    {
      type: "table",
      head: ["`?error=`", "Usual cause"],
      rows: [
        ["`sso_email_not_allowed`", "The email is on a domain the organization hasn't verified, or is missing. Add the `email` claim to the ID token."],
        ["`sso_email_not_verified`", "The provider sent `email_verified: false`."],
        ["`signup_disabled`", "The user has no account, and `disableSignUp` is on."],
        ["`sso_not_found`", "The redirect URI's `providerId` matches no connection, or it is off."],
        ["`state_mismatch`", "The sign-in took too long, or finished in another browser."],
        ["`invalid_id_token`", "Wrong issuer or client ID, or a bad signature."],
        ["`access_denied`", "The user isn't assigned to the app in the identity provider."],
      ],
    },
  ],
};

export const okta: DocPage = {
  slug: "enterprise/okta",
  title: "Okta",
  description: "Sign in with OpenID Connect and provision with SCIM from one Okta app.",
  blocks: [
    { type: "h2", text: "Sign-in" },
    {
      type: "steps",
      items: [
        { title: "Create the app", text: "In the Admin Console, open Applications, Create App Integration, then OIDC and Web Application." },
        { title: "Add the redirect URI", text: "Set Sign-in redirect URIs to the URI you were given." },
        { title: "Assign people", text: "Under Assignments, give the app to the people or groups who should sign in." },
        { title: "Send the values", text: "The issuer is your Okta domain, such as `https://acme.okta.com`, or the URL of your custom authorization server. Send the Client ID and secret securely." },
      ],
    },
    { type: "h2", text: "Roles from groups" },
    { type: "p", text: "On the Sign On tab, add a Groups claim named `groups` with a narrow filter, such as Starts with `App-`. Set `groupsClaim: \"groups\"` on the connection and map the names to roles. Keep the filter narrow, so the ID token stays small." },
    { type: "h2", text: "SCIM" },
    {
      type: "steps",
      items: [
        { title: "Turn on SCIM", text: "On the General tab, set Provisioning to SCIM." },
        { title: "Fill in the connector", text: "Base URL is the SCIM base URL, the unique identifier is `userName`, and authentication is HTTP Header with the `scim_…` token." },
        { title: "Test it", text: "Test Connector Configuration should find Users and Groups." },
        { title: "Turn on actions", text: "Under To App, turn on Create Users, Update User Attributes and Deactivate Users. Push the groups that map to roles." },
      ],
    },
    { type: "p", text: "Okta user names must be emails on a domain the organization verified, or the push fails with `invalidValue`." },
    { type: "h2", text: "With SAML instead" },
    {
      type: "steps",
      items: [
        { title: "Create a SAML 2.0 app", text: "Single sign-on URL is the ACS URL, and Audience URI is the entity ID." },
        { title: "Set the name ID", text: "Name ID format is EmailAddress, and Application username is Email." },
        { title: "Add the attributes", text: "Add `displayName` from `user.displayName`, and a group attribute named `groups` with a narrow filter." },
        { title: "Send the metadata", text: "Leave the assertion signed with RSA-SHA256, assign people, and send the metadata from the Sign On tab." },
      ],
    },
    { type: "p", text: "Create the connection with `attributeMapping: { groups: \"groups\", name: \"displayName\" }`." },
    { type: "h2", text: "Check it" },
    { type: "list", items: ["A test user signs in and lands in the right organization.", "Taking the app away from the user in Okta ends their sessions soon after the push."] },
  ],
};

export const entraId: DocPage = {
  slug: "enterprise/entra-id",
  title: "Microsoft Entra ID",
  description: "Sign in through an app registration and provision through an enterprise application.",
  blocks: [
    { type: "h2", text: "Sign-in" },
    {
      type: "steps",
      items: [
        { title: "Register the app", text: "Open App registrations, New registration, and pick this organizational directory only. Add a Web redirect URI." },
        { title: "Make a secret", text: "Under Certificates & secrets, make a client secret and note when it expires. Sign-in stops that day unless it is rotated." },
        { title: "Add the email claim", text: "Under Token configuration, add the optional `email` claim to the ID token." },
        { title: "Send the values", text: "The issuer is `https://login.microsoftonline.com/<tenant-id>/v2.0`. Never `common` or `organizations`, which mean any tenant." },
      ],
    },
    { type: "h2", text: "Roles from groups" },
    { type: "p", text: "Entra ID sends group object IDs, not names, so map IDs to roles. For readable names, define App roles such as `Admin`, assign them to groups, and set `groupsClaim: \"roles\"`." },
    { type: "h2", text: "SCIM" },
    { type: "p", text: "Open the enterprise application, then Provisioning, and set the mode to Automatic. Tenant URL is the SCIM base URL and Secret Token is the `scim_…` token. Scope it to assigned users and groups. Entra ID pushes about every 40 minutes; use Provision on demand to push one user now." },
    { type: "h2", text: "With SAML instead" },
    {
      type: "steps",
      items: [
        { title: "Create your own application", text: "Under Enterprise applications, choose one that isn't in the gallery, then Single sign-on and SAML." },
        { title: "Fill in the basic configuration", text: "Identifier is the entity ID, and Reply URL is the ACS URL." },
        { title: "Set the claims", text: "Unique User Identifier is `user.mail` with the Email address format. Add a group claim for groups assigned to the application." },
        { title: "Send the metadata", text: "Keep Sign SAML assertion and SHA-256, and send the Federation Metadata XML." },
      ],
    },
    { type: "p", text: "Entra sends group object IDs in the claim `http://schemas.microsoft.com/ws/2008/06/identity/claims/groups`. Set that as `attributeMapping.groups`, and use the IDs in `roleMapping`." },
    { type: "h2", text: "Check it" },
    { type: "list", items: ["A test user signs in and lands in the right organization.", "Removing the user's assignment ends their sessions on the next provisioning cycle."] },
  ],
};

export const googleWorkspace: DocPage = {
  slug: "enterprise/google-workspace",
  title: "Google Workspace",
  description: "Sign in with a Google OAuth client limited to your Workspace, or with SAML.",
  blocks: [
    { type: "p", text: "Set the OAuth consent screen's user type to Internal, then make a Web application OAuth client with the redirect URI you were given. The issuer is `https://accounts.google.com`." },
    { type: "p", text: "Google uses one issuer for every account, so the domain check does the work: only emails on domains the organization verified are accepted, and a personal Gmail account is refused." },
    { type: "h2", text: "With SAML, for roles from groups" },
    { type: "p", text: "The OpenID Connect sign-in carries no groups, but SAML can." },
    {
      type: "steps",
      items: [
        { title: "Add a custom SAML app", text: "In the Google Admin console, open Apps, then Web and mobile apps. Download the IdP metadata." },
        { title: "Set the service provider details", text: "ACS URL and Entity ID are the two values you were given. Leave Signed response off, so Google signs the assertion itself, which Authward requires. Name ID is the primary email, in the EMAIL format." },
        { title: "Send the groups", text: "Under Group membership, pick the groups and name the app attribute `groups`." },
        { title: "Turn the app on", text: "Under User access, for the right organizational units." },
      ],
    },
    { type: "h2", text: "When someone leaves" },
    { type: "callout", tone: "warn", text: "Google offers no SCIM to custom apps and sends no groups in the ID token. New members get `defaultRole`, and leavers keep the sessions they already have until they expire, so remove them in your app too." },
  ],
};
