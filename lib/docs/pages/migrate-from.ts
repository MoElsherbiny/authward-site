import type { Block, DocPage } from "../types";

const importStep = (mapper: string): Block => ({
  type: "p",
  text: `Move the users themselves with \`${mapper}\` from \`@authward/migrate\`. Ids, emails, linked accounts and password hashes come across, so nobody has to reset a password. [Move your users](/docs/guides/migrate) has the steps.`,
});

const signInAgain: Block = {
  type: "callout",
  tone: "note",
  text: "Sessions don't move. Authward stores only a hash of each session token and uses its own cookie names, so every user signs in once after the switch. Plan the switch for a quiet hour and say so on the sign-in page.",
};

export const fromBetterAuth: DocPage = {
  slug: "guides/migrate/better-auth",
  title: "From Better Auth",
  description: "Swap the imports, keep the shape of your config and move your users with their passwords.",
  blocks: [
    { type: "p", text: "The two libraries are close in shape: one server object, one route handler, one typed client and plugins on both sides. Most of the work is changing imports." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Better Auth", "Authward"],
      rows: [
        ["`betterAuth({ ... })`", "`createAuth({ ... })` from `@authward/core`"],
        ["`toNextJsHandler(auth)` from `better-auth/next-js`", "`toNextJsHandler(auth)` from `@authward/next`"],
        ["`createAuthClient()` from `better-auth/react`", "`createAuthClient<typeof auth>()` from `@authward/client/react`"],
        ["`socialProviders: { github: { ... } }`", "`socialProviders: [github({ ... })]` from `@authward/core/social-providers`"],
        ["Plugins from `better-auth/plugins`", "Plugins from `@authward/plugins`, with client plugins from `@authward/plugins/client`"],
        ["`emailOTP()`", "`emailOtp()`"],
        ["`username()`", "`username()` from `@authward/plugins/username`"],
        ["`passkey()`", "`passkey()` from `@authward/passkey`"],
        ["`jwt()`, `oidcProvider()`", "`jwt()` and the OpenID provider, both in `@authward/jwt`"],
        ["`auth.api.getSession({ headers })`", "The same call"],
      ],
    },
    { type: "h2", text: "Server" },
    {
      type: "tabs",
      tabs: [
        { label: "Before", lang: "ts", filename: "lib/auth.ts", code: `import { betterAuth } from "better-auth";\nimport { twoFactor, organization } from "better-auth/plugins";\n\nexport const auth = betterAuth({\n  database: pool,\n  emailAndPassword: { enabled: true },\n  socialProviders: { github: { clientId, clientSecret } },\n  plugins: [twoFactor(), organization()],\n});` },
        { label: "After", lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { github } from "@authward/core/social-providers";\nimport { organization, twoFactor } from "@authward/plugins";\nimport { adapter } from "./database"; // one of the adapters\n\nexport const auth = createAuth({\n  secret: process.env.AUTH_SECRET,\n  database: adapter,\n  emailAndPassword: { enabled: true },\n  socialProviders: [github({ clientId, clientSecret })],\n  plugins: [twoFactor(), organization()],\n});` },
      ],
    },
    { type: "h2", text: "Database" },
    { type: "p", text: "The core tables have the same four names, but Authward never stores a secret in plain text: `session.token` becomes `tokenHash`, `account.password` becomes `passwordHash` and `verification.value` becomes `valueHash`. Create the Authward tables in a new schema or database, with `npx @authward/cli generate` or, with Kysely, `migrate`. Then import." },
    importStep("fromBetterAuth({ users, accounts })"),
    { type: "p", text: "Better Auth's scrypt hashes are checked as they are, and each one is replaced with an Authward hash the next time that user signs in. Two-factor secrets and organizations can move too: Better Auth encrypts its secrets, so decrypt those columns first." },
    { type: "callout", tone: "warn", text: "New passwords need 15 characters by default, and Better Auth's default is 8. Existing passwords keep working. Tell users, or set `minPasswordLength`." },
    signInAgain,
  ],
};

export const fromAuthJs: DocPage = {
  slug: "guides/migrate/authjs",
  title: "From Auth.js",
  description: "Replace NextAuth with a handler, a typed client and database sessions, and keep your users.",
  blocks: [
    { type: "p", text: "Auth.js puts providers, callbacks and the session strategy in one config. In Authward, sign-in methods are options, extra behavior lives in hooks and plugins, and sessions are always rows in your database that you can list and revoke." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Auth.js", "Authward"],
      rows: [
        ["`NextAuth({ providers, adapter })`", "`createAuth({ socialProviders, database })`"],
        ["`export const { GET, POST } = handlers`", "`toNextJsHandler(auth)` in one catch-all route"],
        ["`auth()` on the server", "`auth.api.getSession({ headers: await headers() })`"],
        ["`signIn(\"github\")`", "`authClient.signIn.social({ provider: \"github\" })`"],
        ["`useSession()` with `SessionProvider`", "`authClient.useSession()`, with no provider"],
        ["Credentials provider", "`emailAndPassword: { enabled: true }`, with real sign-up, reset and verification"],
        ["`callbacks.jwt` and `callbacks.session`", "`hooks` and `databaseHooks`, or a plugin"],
        ["`middleware.ts` with `auth`", "`getSessionCookie` in `proxy.ts`, then the full check in the page"],
        ["JWT sessions", "Database sessions, with an optional signed cookie cache"],
      ],
    },
    { type: "h2", text: "Client" },
    {
      type: "tabs",
      tabs: [
        { label: "Before", lang: "tsx", code: `import { signIn, useSession } from "next-auth/react";\n\nconst { data: session } = useSession();\nawait signIn("github");` },
        { label: "After", lang: "tsx", code: `import { authClient } from "@/lib/auth-client";\n\nconst { data: session } = authClient.useSession();\nawait authClient.signIn.social({ provider: "github" });` },
      ],
    },
    { type: "h2", text: "Users" },
    importStep("fromAuthJs({ users, accounts, passwordField })"),
    { type: "p", text: "Auth.js doesn't store passwords itself. If your Credentials provider checked bcrypt hashes from your own column, pass that column's name as `passwordField` and they keep working. With JWT sessions and no adapter there is no user table to import, so users start fresh: signing in with the same provider creates their Authward account." },
    signInAgain,
  ],
};
