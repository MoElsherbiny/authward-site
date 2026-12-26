import type { DocPage } from "../types";

const setup = `import { createAuth } from "@authward/core";
import { github, google } from "@authward/core/social-providers";

export const auth = createAuth({
  secret: process.env.AUTH_SECRET,
  database: adapter,
  socialProviders: [
    google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    github({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  accountLinking: { trustedProviders: ["google"] },
});`;

const client = `// Goes to the provider, then back to /dashboard
await authClient.signIn.social({ provider: "github", callbackURL: "/dashboard" });

// Link another provider to the signed-in user
await authClient.linkSocial({ provider: "google", callbackURL: "/settings" });`;

const tokens = `const { accessToken } = await auth.api.getAccessToken({
  headers: request.headers,
  body: { providerId: "github" },
});`;

const idToken = `await auth.api.signInSocial({
  body: { provider: "google", idToken: { token, nonce } },
});`;

const oneTap = `import { googleOneTap } from "@authward/client/one-tap";

const result = await googleOneTap(authClient, { clientId: GOOGLE_CLIENT_ID });
if (result.status === "done") location.assign("/dashboard");`;

const proxy = `createAuth({
  baseURL: isPreview ? \`https://\${process.env.VERCEL_URL}\` : "https://app.example.com",
  oauthProxy: {
    productionURL: "https://app.example.com",
    secret: process.env.OAUTH_PROXY_SECRET!, // shared by both, and not AUTH_SECRET
    previewOrigins: ["https://*-my-team.vercel.app"],
  },
});`;

export const socialSignIn: DocPage = {
  slug: "concepts/social-sign-in",
  title: "Social sign-in",
  description: "Sign in with Google, GitHub, Apple and more, link accounts and use provider tokens.",
  blocks: [
    { type: "p", text: "Let people sign in with an account they already have. Social sign-in is built into core with [30 providers](/docs/concepts/social-providers). It takes three steps: create an OAuth app at the provider, add the provider to `createAuth`, and call `signIn.social` from the client." },
    { type: "code", lang: "ts", filename: "auth.ts", code: setup },
    { type: "h2", text: "Callback URL" },
    { type: "p", text: "Register `https://your-app.com/api/auth/callback/{providerId}` at each provider, and `http://localhost:3000/api/auth/callback/{providerId}` for development. For GitHub the path ends in `/callback/github`. The provider gives you the client id and secret for your environment variables. Set `redirectURI` on a provider to use a fixed one." },
    { type: "h2", text: "From the browser" },
    { type: "code", lang: "ts", code: client },
    { type: "p", text: "`callbackURL`, `errorCallbackURL` and `newUserCallbackURL` must be relative or on a trusted origin. With a plugin such as two-factor, the user may land on `callbackURL` with `?challenge=` instead of a session, and you show the second step there. Pass `redirect` to `createAuthClient` to open the URL your own way, such as an in-app browser in React Native." },
    { type: "h2", text: "Endpoints" },
    {
      type: "table",
      head: ["Name", "Route", "What it does"],
      rows: [
        ["`signInSocial`", "`POST /sign-in/social`", "Starts a sign-in, or signs in with an ID token"],
        ["`callbackOAuth`", "`GET` or `POST /callback/:providerId`", "Finishes it and redirects"],
        ["`linkSocial`", "`POST /link-social`", "Links a provider to the signed-in user"],
        ["`listAccounts`", "`GET /list-accounts`", "Lists linked accounts, never their tokens"],
        ["`unlinkAccount`", "`POST /unlink-account`", "Removes one, but never the last way to sign in"],
        ["`getAccessToken`", "server only", "A working provider token, refreshed when needed"],
        ["`refreshToken`", "server only", "Always refreshes"],
        ["`errorPage`", "`GET /error`", "A small page for `?error=` codes"],
      ],
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`socialProviders`", "none", "The providers people can use"],
        ["`accountLinking.enabled`", "`true`", "Lets signed-in users link providers"],
        ["`accountLinking.trustedProviders`", "none", "Providers that may join an existing user with the same verified email"],
        ["`accountLinking.allowDifferentEmails`", "`false`", "Lets users link an account with another email, or one the provider doesn't say it checked"],
        ["`oauthProxy`", "none", "See [Preview deployments](/docs/concepts/social-sign-in#preview-deployments)"],
      ],
    },
    { type: "h2", text: "Linking accounts" },
    {
      type: "list",
      items: [
        "A provider account that is already linked signs its user in.",
        "A new email creates a user, unless the provider has `disableSignUp`.",
        "An email that already has a user joins it only when the provider is in `trustedProviders` and says the email is verified. Otherwise the sign-in stops with `account_not_linked`.",
        "When that user had never verified the email, whoever made the account didn't prove they own it. So its password, passkeys, API keys, linked providers and sessions are removed first.",
        "`linkSocial` needs the same email unless `allowDifferentEmails` is on, and checks the same user is still signed in at the callback. Facebook, and Microsoft without the `xms_edov` claim, never say an email is verified, so linking them needs `allowDifferentEmails`.",
        "Linking and unlinking need a recent sign-in or the current password.",
        "After an unlink, Authward asks the provider to end the access it gave, where the provider has a way to.",
      ],
    },
    { type: "h2", text: "Provider tokens" },
    { type: "p", text: "Access, refresh and ID tokens are encrypted with AES-GCM before they are stored. They never reach the browser. To call the provider's API for a user, ask for a token on your server with `getAccessToken`, which refreshes one that is about to run out." },
    { type: "code", lang: "ts", code: tokens },
    { type: "h2", text: "Native and one-tap sign-in" },
    { type: "p", text: "Send the provider's ID token instead of a redirect. It is checked against the provider's keys, issuer, audience, expiry and nonce. Only RS256, ES256 and EdDSA are accepted, and each token signs in once." },
    { type: "code", lang: "ts", code: idToken },
    { type: "p", text: "For Google One Tap in the browser, the helper loads Google's script, makes the nonce, shows the prompt and signs in:" },
    { type: "code", lang: "ts", code: oneTap },
    { type: "p", text: "The status is `done`, `dismissed`, `skipped` (Google chose not to show it) or `failed`. Google often skips the prompt, so keep a normal button too, and add your site to the client's authorized JavaScript origins in the Google Cloud console." },
    { type: "h2", text: "Preview deployments" },
    { type: "p", text: "Hosts such as Vercel give each branch its own address, which can't be registered at a provider. With `oauthProxy`, previews use production's callback. Set the same value on both:" },
    { type: "code", lang: "ts", code: proxy },
    { type: "p", text: "Production checks that the preview is on the list, then sends the browser on to it to finish the sign-in. Production never sees a token." },
    { type: "h2", text: "Security" },
    {
      type: "list",
      items: [
        "PKCE with S256, except at providers whose docs rule it out (Slack, TikTok and GitHub Enterprise Server), and a nonce for OpenID providers.",
        "The state lives in an encrypted cookie and a hashed single-use row for ten minutes, so a callback works once, in the browser that started it.",
        "Signing keys are cached and refetched once on an unknown key id.",
        "Errors come back as `?error=` codes. The reason, such as a wrong client secret, is in your server log as `Provider sign-in failed`. See [error codes](/docs/reference/errors#oauth-callback-errors).",
      ],
    },
  ],
};
