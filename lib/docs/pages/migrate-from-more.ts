import type { DocPage } from "../types";

const signInAgain = "Sessions don't move, so every user signs in once after the switch.";

export const fromClerk: DocPage = {
  slug: "guides/migrate/clerk",
  title: "From Clerk",
  description: "Bring sign-in, user data and organizations into your own database, with ready-made screens.",
  blocks: [
    { type: "p", text: "Clerk hosts your users. Authward keeps them in your database, so you trade a dashboard you rent for tables you own. The prebuilt screens and organizations still come with it." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Clerk", "Authward"],
      rows: [
        ["`<ClerkProvider>`", "`<AuthUIProvider client={authClient}>` from `@authward/react-ui`, around the screens only"],
        ["`<SignIn />`, `<SignUp />`", "`<SignIn />`, `<SignUp />`, or the hosted pages with `<AuthPage />`"],
        ["`<UserButton />`", "`<UserButton />`"],
        ["`<UserProfile />`", "`<ProfileSettings />`, `<Sessions />`, `<Passkeys />` and `<TwoFactorSetup />`"],
        ["`<OrganizationSwitcher />`", "`<OrganizationSwitcher />` with the [organization plugin](/docs/plugins/organization)"],
        ["`clerkMiddleware()`", "`getSessionCookie` in `proxy.ts`, then the full check in the page"],
        ["`auth()` from `@clerk/nextjs/server`", "`auth.api.getSession({ headers: await headers() })`"],
        ["`useUser()`", "`authClient.useSession()`"],
        ["Webhooks to sync users", "Not needed: users are rows in your database. Use [webhooks](/docs/plugins/webhooks) for other systems."],
      ],
    },
    { type: "h2", text: "Users" },
    { type: "p", text: "Export users as CSV from the Clerk dashboard, which has the password hashes, and get the users from Clerk's Backend API, which has their linked accounts and bans. Import both with `fromClerk({ csv: parseCsv(text), users })` from `@authward/migrate`. Clerk's bcrypt hashes keep working. [Move your users](/docs/guides/migrate) has the steps." },
    { type: "p", text: "Clerk user ids look like `user_2abc…`. They are kept as they are, so ids you stored in your own tables still match." },
    { type: "callout", tone: "warn", text: "The CSV has no linked accounts. With the CSV alone, someone who only ever used Google gets `ACCOUNT_NOT_LINKED`. Pass the API users too, or add the provider to `accountLinking.trustedProviders`." },
    { type: "callout", tone: "note", text: `${signInAgain} Organizations and memberships aren't in the user export. Get them from the Backend API and import them with \`importOrganizations\` and \`clerkOrganizations\`.` },
  ],
};

export const fromSupabase: DocPage = {
  slug: "guides/migrate/supabase",
  title: "From Supabase Auth",
  description: "Keep Supabase for your database and storage, and move sign-in to Authward.",
  blocks: [
    { type: "p", text: "You can keep Supabase as your database and only replace Supabase Auth. Authward's tables live next to your own in Supabase Postgres, through the [Supabase adapter guide](/docs/adapters/supabase)." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Supabase Auth", "Authward"],
      rows: [
        ["`supabase.auth.signUp()`", "`authClient.signUp.email()`"],
        ["`supabase.auth.signInWithPassword()`", "`authClient.signIn.email()`"],
        ["`supabase.auth.signInWithOAuth()`", "`authClient.signIn.social({ provider })`"],
        ["`supabase.auth.signInWithOtp()`", "The [magic link](/docs/plugins/magic-link) or [email code](/docs/plugins/email-otp) plugins"],
        ["`supabase.auth.getUser()` on the server", "`auth.api.getSession({ headers })`"],
        ["`onAuthStateChange()`", "`authClient.useSession()`, or `onEvent` on the server"],
        ["`auth.users`", "The `user` and `account` tables in your own schema"],
      ],
    },
    { type: "h2", text: "Row level security" },
    { type: "p", text: "Policies that call `auth.uid()` read Supabase's own token, so they see no user once Authward signs people in. Before you switch, move those checks into server code: read the session with `auth.api.getSession`, then query with the user's id in the `where` clause. Keep RLS on with no client policies, so the Data API can't read the tables." },
    { type: "callout", tone: "warn", text: "Don't turn RLS off to make old queries work. Move the query to your server first, then switch." },
    { type: "h2", text: "Users" },
    { type: "p", text: "Read `auth.users` and `auth.identities` with a SQL query and import them with `fromSupabase({ users, identities })`. Supabase's bcrypt hashes keep working, and user ids stay the same UUIDs, so your foreign keys still match. [Move your users](/docs/guides/migrate) has the steps." },
    { type: "callout", tone: "note", text: signInAgain },
  ],
};

export const fromFirebase: DocPage = {
  slug: "guides/migrate/firebase",
  title: "From Firebase Authentication",
  description: "Move sign-in to your own server and database, with Firebase's own password hashes.",
  blocks: [
    { type: "p", text: "Firebase signs users in on the client and hands your backend an ID token. Authward signs users in on your server with an HttpOnly cookie, and can still give other services a signed token when they need one." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Firebase", "Authward"],
      rows: [
        ["`createUserWithEmailAndPassword()`", "`authClient.signUp.email()`"],
        ["`signInWithEmailAndPassword()`", "`authClient.signIn.email()`"],
        ["`signInWithPopup(new GoogleAuthProvider())`", "`authClient.signIn.social({ provider: \"google\" })`"],
        ["`onAuthStateChanged()`", "`authClient.useSession()`"],
        ["`verifyIdToken()` in the Admin SDK", "`auth.api.getSession({ headers })`, or `createJwtVerifier` from `@authward/jwt/verify` in another service"],
        ["Custom claims", "Fields on the user, roles from the [admin](/docs/plugins/admin) or [organization](/docs/plugins/organization) plugins, and claims in [JWTs](/docs/plugins/jwt)"],
        ["Anonymous sign-in", "The [anonymous plugin](/docs/plugins/anonymous)"],
      ],
    },
    { type: "h2", text: "Users" },
    { type: "p", text: "Export with `firebase auth:export users.json --format=json` and import with `fromFirebase(json)`. Firebase uses its own scrypt variant, so copy your project's hash parameters from the Firebase console into `legacyPasswords({ firebase: { ... } })`. [Move your users](/docs/guides/migrate) has the steps." },
    { type: "callout", tone: "warn", text: "The signer key from the hash parameters can check every exported password. Keep it in a secret, never in source control, and remove it once the legacy hashes are gone." },
    { type: "h2", text: "Security rules" },
    { type: "p", text: "Firestore and Storage rules that read `request.auth` only know Firebase users. Move reads and writes that depend on the user to your server, where you check the Authward session first." },
    { type: "callout", tone: "note", text: signInAgain },
  ],
};

export const fromAuth0: DocPage = {
  slug: "guides/migrate/auth0",
  title: "From Auth0",
  description: "Bring Auth0 users, password hashes and organizations into your own database.",
  blocks: [
    { type: "p", text: "Auth0 hosts your user directory and Universal Login behind a per-MAU plan. Authward keeps users, organizations and enterprise SSO in your own database and server, with no hosted service in between." },
    { type: "h2", text: "What maps to what" },
    {
      type: "table",
      head: ["Auth0", "Authward"],
      rows: [
        ["Universal Login", "Prebuilt `<AuthPage />` from `@authward/react-ui` (or your framework kit)"],
        ["`@auth0/nextjs-auth0` / `auth0-spa-js`", "`@authward/next` and `@authward/client/react`"],
        ["Actions / Rules / Hooks", "`hooks`, `databaseHooks` and `onEvent` on `createAuth`"],
        ["Auth0 Organizations", "The [organization plugin](/docs/plugins/organization)"],
        ["Enterprise SAML / OIDC connections", "The [SSO](/docs/plugins/sso), [SAML](/docs/plugins/saml) and [SCIM](/docs/plugins/scim) plugins"],
        ["Machine-to-Machine apps", "The [client credentials plugin](/docs/plugins/client-credentials) in `@authward/jwt`"],
        ["Management API user search and bans", "The [admin plugin](/docs/plugins/admin) and `@authward/dashboard`"],
      ],
    },
    { type: "h2", text: "Users and passwords" },
    { type: "p", text: "Run an Auth0 user export job (newline-delimited JSON) and request the password hash export from Auth0 support. Parse both files with `parseNdjson` and pass them to `fromAuth0`. Auth0's bcrypt password hashes keep working through `legacyPasswords()` and upgrade automatically on the user's next sign-in. Blocked Auth0 users arrive banned when the `admin` plugin is installed." },
    {
      type: "code",
      lang: "ts",
      filename: "import-auth0.ts",
      code: `import { readFile } from "node:fs/promises";
import { auth0Organizations, fromAuth0, importOrganizations, importUsers, parseNdjson } from "@authward/migrate";
import { auth } from "./auth";

const users = parseNdjson(await readFile("auth0-users.ndjson", "utf8"));
const passwordHashes = parseNdjson(await readFile("auth0-hashes.ndjson", "utf8"));

const people = fromAuth0({ users, passwordHashes });
console.log(await importUsers(auth, people, { dryRun: true }));
await importUsers(auth, people);

// If you use Auth0 Organizations, export each organization with its members:
await importOrganizations(auth, auth0Organizations({ organizations: auth0Orgs }));`,
    },
    { type: "p", text: "Auth0 user ids such as `auth0|64f...` are preserved as the user's id so foreign keys in your own tables still match. Provider names like `google-oauth2` and `windowslive` map to `google` and `microsoft`. Configure those providers with the same OAuth client id before switching." },
    { type: "callout", tone: "warn", text: "Auth0 does not export MFA secrets or TOTP seeds. Users who had multi-factor authentication enabled are recorded under `two-factor` in `dropped` and should enroll their authenticator app again promptly after the switch." },
    { type: "callout", tone: "note", text: `${signInAgain} [Move your users](/docs/guides/migrate) covers dry runs, provider checks and retiring \`legacyPasswords\`.` },
  ],
};
