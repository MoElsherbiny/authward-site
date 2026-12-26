import type { DocPage } from "../types";

const apple = `apple({
  clientId: "com.example.web",
  key: { teamId: "TEAMID", keyId: "KEYID", privateKey: process.env.APPLE_PRIVATE_KEY! },
  audience: ["com.example.ios"], // native sign-in from your iOS app
})`;

const generic = `import { genericOAuth } from "@authward/plugins";

createAuth({
  plugins: [
    genericOAuth({
      config: [
        { providerId: "keycloak", clientId, clientSecret, discoveryUrl: "https://id.example.com/realms/main" },
        {
          providerId: "corp",
          clientId,
          clientSecret,
          authorizationUrl: "https://sso.corp.example/authorize",
          tokenUrl: "https://sso.corp.example/token",
          userInfoUrl: "https://sso.corp.example/userinfo",
        },
      ],
    }),
  ],
});`;

const preset = `import { genericOAuth, okta } from "@authward/plugins";

createAuth({
  plugins: [genericOAuth({ config: [okta({ clientId, clientSecret, domain: "acme.okta.com" })] })],
});`;

export const socialProviders: DocPage = {
  slug: "concepts/social-providers",
  title: "Social providers",
  description: "The 30 built-in providers, what each one needs, and how to add any other.",
  blocks: [
    { type: "p", text: "Import providers from `@authward/core/social-providers` and add them to `socialProviders`, as [Social sign-in](/docs/concepts/social-sign-in) shows. A verified email matters because only then can a provider account join an existing user." },
    {
      type: "table",
      head: ["Provider", "Import", "Email counts as verified when"],
      rows: [
        ["Amazon", "`amazon()`", "never"],
        ["Amazon Cognito", "`cognito()`", "`email_verified` is true"],
        ["Apple", "`apple()`", "`email_verified` is true"],
        ["Asana", "`asana()`", "`email_verified` is true"],
        ["Atlassian", "`atlassian()`", "never"],
        ["Discord", "`discord()`", "`verified` is true"],
        ["Dropbox", "`dropbox()`", "`email_verified` is true"],
        ["Facebook", "`facebook()`", "never"],
        ["Figma", "`figma()`", "never"],
        ["GitHub", "`github()`", "the primary email is verified"],
        ["GitLab", "`gitlab()`", "`email_verified` is true"],
        ["Google", "`google()`", "`email_verified` is true"],
        ["Hugging Face", "`huggingface()`", "`email_verified` is true"],
        ["Kakao", "`kakao()`", "`is_email_valid` and `is_email_verified` are true"],
        ["LINE", "`line()`", "never"],
        ["Linear", "`linear()`", "never"],
        ["LinkedIn", "`linkedin()`", "`email_verified` is true"],
        ["Microsoft", "`microsoft()`", "the `xms_edov` claim is true"],
        ["Notion", "`notion()`", "`person.email_verified` is true"],
        ["PayPal", "`paypal()`", "`email_verified` is true"],
        ["Reddit", "`reddit()`", "never: no email is shared"],
        ["Roblox", "`roblox()`", "`email_verified` is true, when you add the `email` scope"],
        ["Salesforce", "`salesforce()`", "`email_verified` is true"],
        ["Slack", "`slack()`", "`email_verified` is true"],
        ["Spotify", "`spotify()`", "never: no email is shared"],
        ["TikTok", "`tiktok()`", "never: no email is shared"],
        ["Twitch", "`twitch()`", "`email_verified` is true"],
        ["Vercel", "`vercel()`", "`email_verified` is true"],
        ["X", "`x()`", "`confirmed_email` is present"],
        ["Zoom", "`zoom()`", "never"],
      ],
    },
    { type: "p", text: "A new user of a provider that shares no email gets `EMAIL_NOT_FOUND`. Signed-in users can still link it." },
    { type: "h2", text: "Options of every provider" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`clientId`", "required", "From the provider's developer console"],
        ["`clientSecret`", "needed by most", "Can be left out where PKCE alone is enough"],
        ["`scopes`", "the provider's defaults", "Scopes to add"],
        ["`disableDefaultScopes`", "`false`", "Ask only for the scopes you pass"],
        ["`redirectURI`", "`/api/auth/callback/{id}`", "A fixed callback URL"],
        ["`authorizationParams`", "none", "Extra values for the authorization URL"],
        ["`pkce`", "on, unless the provider rules it out", "Whether to send PKCE"],
        ["`disableSignUp`", "`false`", "Refuse new users from this provider"],
        ["`audience`", "none", "Other client ids whose ID tokens are accepted, such as your mobile apps"],
        ["`mapProfileToUser`", "none", "Fills your own user fields from the profile"],
      ],
    },
    { type: "h2", text: "Provider notes" },
    {
      type: "list",
      items: [
        "**Google:** `accessType: \"offline\"` for a refresh token, `prompt`, and `hd` for one Workspace domain, checked at every sign-in.",
        "**GitHub:** asks for `user:email` so a private email can be read. `baseURL` for GitHub Enterprise Server.",
        "**Microsoft:** `tenantId`, default `common`. Turn on the `xms_edov` optional claim to get verified emails. `authority` picks a national cloud.",
        "**GitLab:** `issuer` for a self-hosted GitLab.",
        "**Facebook:** `version`, default `v26.0`.",
        "**Slack:** `team` to pick a workspace.",
        "**Discord:** `prompt: \"none\"` skips the consent screen for users who approved before.",
        "**Vercel:** turn on the `email` and `profile` scopes in your app's settings.",
        "**Cognito:** `domain` and `userPoolId`, both needed.",
        "**Salesforce:** `loginUrl` for your My Domain or a sandbox.",
        "**PayPal:** `environment: \"sandbox\"` for testing.",
        "**Dropbox:** `accessType: \"offline\"`, and **Reddit:** `duration: \"permanent\"`, for a refresh token.",
        "**Zoom, Kakao and Notion:** scopes and the email are set in the provider's console.",
      ],
    },
    { type: "h2", text: "Apple" },
    { type: "p", text: "Pass your key and Authward signs a short-lived client secret for each call. Apple posts the callback as a form, and Authward turns it into a normal redirect. Apple sends the name only the first time, and it is kept." },
    { type: "code", lang: "ts", code: apple },
    { type: "h2", text: "Any OAuth or OpenID provider" },
    { type: "p", text: "`genericOAuth` adds a provider by discovery URL or by hand. The discovery document must use HTTPS and its issuer must match. `getUserInfo` replaces the profile lookup." },
    { type: "code", lang: "ts", code: generic },
    { type: "p", text: "Presets fill in the discovery URL for common identity providers: `auth0`, `okta`, `keycloak`, `entraId`, `cognitoOidc`, `authentik`, `zitadel`, `oneLogin` and `pingOne`, all from `@authward/plugins`." },
    { type: "code", lang: "ts", code: preset },
    { type: "callout", tone: "note", text: "This is for a provider all your users share. To let each customer company bring its own identity provider, use [Enterprise SSO](/docs/plugins/sso)." },
  ],
};
