import type { DocPage } from "../types";

export const migrateUsers: DocPage = {
  slug: "guides/migrate",
  title: "Move your users",
  description: "Import users from Better Auth, Auth.js, Clerk, Supabase, Firebase or Auth0 without password resets.",
  blocks: [
    { type: "p", text: "`@authward/migrate` reads each system's export, creates the users with their linked sign-in methods, phone numbers, roles and organizations, and checks their old password hashes. The first time a user signs in, the old hash is replaced with an Authward one, so legacy hashes fade out on their own. You need an app with a working `createAuth` and its tables. Try the whole move on a copy first." },
    { type: "code", lang: "bash", code: "npm install @authward/migrate" },
    { type: "p", text: "It is a normal dependency, not a dev dependency: your app checks old passwords with it at every sign-in until the last one is upgraded." },
    {
      type: "steps",
      items: [
        {
          title: "Accept the old hashes",
          text: "Wrap your password hasher. New passwords still use Authward's hasher, or the one you pass as `current`.",
          code: { lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { legacyPasswords } from "@authward/migrate";\n\nexport const auth = createAuth({\n  // ...\n  emailAndPassword: {\n    enabled: true,\n    password: legacyPasswords({\n      // Only for Firebase: Authentication, Users, Password hash parameters\n      firebase: {\n        signerKey: process.env.FIREBASE_SIGNER_KEY!,\n        saltSeparator: process.env.FIREBASE_SALT_SEPARATOR!,\n        rounds: 8,\n        memCost: 14,\n      },\n    }),\n  },\n});` },
        },
        { title: "Export from the old system", text: "Use the table below. Treat these files like a database backup, because they hold password hashes, and delete them when the import is done." },
        {
          title: "Try it, then import",
          text: "Run the import once from a script with your production configuration. `dryRun` checks and counts every user and writes nothing. In its result, `missingProviders` names providers to set up first, `withoutSignInMethod` lists who will need a password reset, and `droppedCounts` says how much stays behind.",
          code: { lang: "ts", filename: "import.ts", code: `import { fromSupabase, importUsers } from "@authward/migrate";\nimport { auth } from "./auth";\n\nconst people = fromSupabase({ users: supabaseUsers, identities: supabaseIdentities });\nconsole.log(await importUsers(auth, people, { dryRun: true }));\nconst result = await importUsers(auth, people);\n// { created: 1204, skipped: [{ email, reason }], failed: [], dropped: [{ email, what, why }],\n//   withoutPassword: 37, withoutSignInMethod: [], missingProviders: [], ... }` },
        },
        { title: "Check it before you switch", text: "Sign in as one user of each kind: with a password, with each provider and with a second factor. Then import again just before the switch, to pick up people who signed up since. Users who are already there are skipped." },
      ],
    },
    { type: "h2", text: "Sources" },
    {
      type: "table",
      head: ["Source", "What to export", "Mapper"],
      rows: [
        ["Better Auth", "Rows of `user` and `account`", "`fromBetterAuth({ users, accounts })`"],
        ["Auth.js", "Rows of `users` and `accounts`", "`fromAuthJs({ users, accounts, passwordField })`"],
        ["Clerk", "The user CSV from the dashboard, and the users from the Backend API for linked accounts and bans", "`fromClerk({ csv: parseCsv(text), users })`"],
        ["Supabase", "Rows of `auth.users` and `auth.identities`, and of `auth.mfa_factors` to keep authenticator apps", "`fromSupabase({ users, identities, mfaFactors })`"],
        ["Firebase", "`firebase auth:export users.json --format=json`", "`fromFirebase(json)`"],
        ["Auth0", "The user export job, and the password hash export that Auth0 support sends", "`fromAuth0({ users, passwordHashes })`"],
      ],
    },
    {
      type: "table",
      head: ["Hash format", "Where it comes from"],
      rows: [
        ["bcrypt, cost 4 to 14", "Supabase, Clerk, Auth0 and most Auth.js and custom apps"],
        ["Better Auth scrypt", "Better Auth's default hasher"],
        ["Firebase scrypt", "Firebase Authentication, with your project's hash settings"],
      ],
    },
    { type: "p", text: "The checks run on every runtime, but bcrypt in JavaScript uses CPU: pass a native check as `bcrypt` when many users have cost 12 or more. A cost above 14, or Firebase settings out of range, is refused so a bad row can't slow the server down. For other formats, such as argon2id, pass your own check in `verifiers`." },
    { type: "h2", text: "Second factors and organizations" },
    { type: "p", text: "Add the plugins first. A phone number, username, role, ban or second factor is kept only when the plugin for it is installed, and a banned user isn't imported at all without `admin`." },
    { type: "code", lang: "ts", code: `import {\n  betterAuthOrganizations,\n  fromBetterAuth,\n  importOrganizations,\n  importUsers,\n} from "@authward/migrate";\nimport { importTwoFactor } from "@authward/plugins";\n\nawait importUsers(auth, fromBetterAuth({ users, accounts, twoFactor: twoFactorRows }), {\n  importTwoFactor,\n});\nawait importOrganizations(auth, betterAuthOrganizations({ organizations, members, invitations }));` },
    { type: "p", text: "There are mappers for the organizations of Clerk (`clerkOrganizations`) and Auth0 (`auth0Organizations`) too." },
    { type: "h2", text: "What the import does" },
    {
      type: "list",
      items: [
        "User ids are kept, so foreign keys in your own tables still point to the right user.",
        "A user whose email or id already exists is skipped and reported, never overwritten, so running the import twice is safe.",
        "Each user and their accounts are written in one transaction, so a failure never leaves half a user behind.",
        "Linked Google, GitHub, Microsoft and other accounts are kept, with provider names mapped to Authward's. Set those providers up with the same client id, because some give each app a different id for the same person.",
        "OAuth tokens are never imported. Users get fresh ones the next time they sign in with that provider.",
        "A password value in an unknown format is dropped and reported, never stored. Those users sign in with a linked account, a magic link or a password reset.",
      ],
    },
    { type: "callout", tone: "warn", text: "Run imports from a trusted script, never from an endpoint. `importUsers` writes users directly and skips sign-up hooks such as consent and rate limits." },
    { type: "h2", text: "After the move" },
    { type: "p", text: "Count credential accounts whose `passwordHash` doesn't start with `$scrypt$` to see how many legacy hashes are left. Once that number stops falling, remove `legacyPasswords` and send the remaining users a password reset email. Passkeys, sessions and texted second factors don't move, so users set those up again. People listed under `two-factor` in `dropped` are protected by their password alone until they do, so tell them soon." },
  ],
};
