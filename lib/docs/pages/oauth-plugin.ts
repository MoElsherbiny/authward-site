import type { DocPage } from "../types";

export const oauth: DocPage = {
  slug: "plugins/oauth",
  title: "OAuth",
  description: "Sign in with 30 built-in providers, or any OAuth 2.0 or OpenID Connect provider.",
  blocks: [
    { type: "p", text: "Thirty providers are built into core, with no plugin to install, and the `genericOAuth` plugin adds any OAuth 2.0 or OpenID Connect provider." },
    { type: "code", lang: "ts", code: `import { github, google } from "@authward/core/social-providers";\n\ncreateAuth({\n  socialProviders: [\n    google({ clientId, clientSecret }),\n    github({ clientId, clientSecret }),\n  ],\n});` },
    { type: "code", lang: "ts", code: `await authClient.signIn.social({ provider: "github", callbackURL: "/dashboard" });` },
    {
      type: "cards",
      items: [
        { title: "Social sign-in", href: "/docs/concepts/social-sign-in", text: "Callback URLs, linking, tokens and native sign-in." },
        { title: "Providers", href: "/docs/concepts/social-providers", text: "Setup notes for each provider and generic OAuth." },
      ],
    },
  ],
};
