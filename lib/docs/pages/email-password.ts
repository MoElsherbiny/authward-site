import type { DocPage } from "../types";

const setup = `import { createAuth } from "@authward/core";
import { mailer } from "./mailer"; // your own email function

export const auth = createAuth({
  database: adapter,
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      await mailer.send(user.email, "Reset your password", \`Open this link: \${url}\`);
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await mailer.send(user.email, "Verify your email", \`Open this link: \${url}\`);
    },
  },
  user: { changeEmail: { enabled: true }, deleteUser: { enabled: true } },
});`;

const signUp = `const { data, error } = await authClient.signUp.email({
  name: "Ada",
  email: "ada@example.com",
  password,
  callbackURL: "/welcome", // where the verification link leads
});
// data.signedIn is false while the email still has to be verified

await authClient.signIn.email({ email: "ada@example.com", password });`;

const reset = `// On "Forgot password?"
await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });

// On /reset-password?token=...
const token = new URLSearchParams(location.search).get("token") ?? "";
const { error } = await authClient.resetPassword({ token, newPassword });`;

const manage = `await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
await authClient.changeEmail({ newEmail: "ada@example.org", password });
await authClient.updateUser({ name: "Ada Lovelace" });

const { data } = await authClient.deleteUser({ password });
// data.outcome is "deleted", "scheduled" or "email-sent"`;

const server = `await auth.api.signUpEmail({ body: { name: "Ada", email: "ada@example.com", password } });
await auth.api.changePassword({
  headers: request.headers, // who is asking
  body: { currentPassword, newPassword, revokeOtherSessions: true },
});`;

const hashers = `import { createScryptHasher, type PasswordHasher } from "@authward/core";

// Stronger scrypt settings. At most 17, because one hash may use 256 MiB.
const hasher = createScryptHasher({ logN: 15 });

// Argon2id on Node.js with @node-rs/argon2
import { hash, verify } from "@node-rs/argon2";
const argon: PasswordHasher = {
  hash: (password) => hash(password),
  verify: ({ hash: stored, password }) => verify(stored, password),
};`;

const lockout = `createAuth({
  emailAndPassword: {
    enabled: true,
    lockout: { maxFailures: 10, window: 900, duration: 900 }, // the defaults; false turns it off
  },
});`;

export const emailPassword: DocPage = {
  slug: "concepts/email-password",
  title: "Email and password",
  description: "Sign up, sign in, verify emails, reset passwords and manage the account.",
  blocks: [
    { type: "p", text: "Email and password is built into core and off until you turn it on. It covers sign-up, sign-in, email verification, password reset, password and email changes, and account deletion." },
    { type: "code", lang: "ts", filename: "lib/auth.ts", code: setup },
    { type: "p", text: "Setting `sendVerificationEmail` also makes verification required: nobody gets a session before they open the link. Without `sendResetPassword`, password reset is off. The [email templates](/docs/plugins/email-templates) package can send both for you." },
    { type: "h2", text: "Sign up and sign in" },
    { type: "code", lang: "ts", code: signUp },
    { type: "p", text: "Emails are trimmed and stored in lower case. When a second step is due, sign-in answers `{ challenge, methods }` instead of a session. See [Two-factor](/docs/plugins/two-factor#pass-a-challenge)." },
    { type: "h2", text: "Reset a password" },
    { type: "code", lang: "ts", code: reset },
    { type: "p", text: "A reset signs out every device, ends a lockout and cancels every other open link of the account." },
    { type: "h2", text: "Manage the account" },
    { type: "code", lang: "ts", code: manage },
    { type: "p", text: "`updateUser` changes the name, the image and your own extra fields, never the email. `setPassword` gives a first password to someone who signed up with a provider." },
    { type: "h2", text: "Call it from your server" },
    { type: "p", text: "The same endpoints exist on `auth.api`:" },
    { type: "code", lang: "ts", code: server },
    { type: "callout", tone: "warn", text: "`auth.api` calls skip rate limits. When a visitor's form triggers one, such as sign-in in a server action, pass `rateLimit: true` with the request headers." },
    { type: "h2", text: "Options" },
    { type: "p", text: "Under `emailAndPassword`:" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`enabled`", "`false`", "Turns the endpoints on."],
        ["`disableSignUp`", "`false`", "Sign-in only, for apps that invite their users."],
        ["`requireEmailVerification`", "on with a sender", "No session until the email is verified. On when `sendVerificationEmail` is set."],
        ["`autoSignIn`", "`true`", "Signs in after sign-up, when no verification is needed."],
        ["`minPasswordLength`", "`15`", "In Unicode characters. At least 8."],
        ["`maxPasswordLength`", "`128`", "At most 256."],
        ["`blockCommonPasswords`", "`true`", "Refuses the 3,000 most common passwords, and ones that contain the user's name, email name or your app's name."],
        ["`contextWords`", "none", "More words a password may not contain."],
        ["`minPasswordScore`", "`0`", "Refuses passwords that score lower, from 0 to 4."],
        ["`passwordHistory`", "`0`", "Refuses the last N passwords, up to 24."],
        ["`checkLeakedPasswords`", "`false`", "Asks Have I Been Pwned with only part of a hash. If the check can't run, the password is allowed and a warning is logged."],
        ["`sendResetPassword`", "none", "Sends the reset link."],
        ["`resetPasswordTokenExpiresIn`", "`1800`", "Seconds a reset link works."],
        ["`revokeSessionsOnPasswordReset`", "`true`", "Signs out every device after a reset."],
        ["`sendSecurityNotice`", "none", "Tells users about password, email and linked account changes."],
        ["`lockout`", "on", "See [Account lockout](/docs/concepts/email-password#account-lockout)."],
        ["`password`", "scrypt", "Your own password hasher."],
      ],
    },
    { type: "p", text: "Under `emailVerification`:" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`sendVerificationEmail`", "none", "Sends the verification link."],
        ["`sendOnSignUp`", "when required", "Sends it right after sign-up."],
        ["`sendOnSignIn`", "`false`", "Sends a new link when an unverified user signs in."],
        ["`autoSignInAfterVerification`", "`false`", "Signs the user in when the link is opened."],
        ["`expiresIn`", "`3600`", "Seconds a link works."],
      ],
    },
    { type: "p", text: "Changing the password length affects new passwords only. People with shorter ones can still sign in. Keep the limit in your forms the same as on the server." },
    { type: "h2", text: "Endpoints" },
    {
      type: "table",
      head: ["Name", "Method and path", "Result"],
      rows: [
        ["`signUpEmail`", "`POST /sign-up/email`", "`{ user, signedIn }`"],
        ["`signInEmail`", "`POST /sign-in/email`", "`{ session, user }` or a challenge"],
        ["`sendVerificationEmail`", "`POST /send-verification-email`", "`{ status: true }`"],
        ["`verifyEmail`", "`GET /verify-email`", "`{ status: true }`, a redirect or a confirm page"],
        ["`requestPasswordReset`", "`POST /request-password-reset`", "`{ status: true }`"],
        ["`resetPasswordCallback`", "`GET /reset-password/:token`", "A redirect to your form"],
        ["`resetPassword`", "`POST /reset-password`", "`{ status: true }`"],
        ["`changePassword`", "`POST /change-password`", "`{ status: true }`"],
        ["`setPassword`", "`POST /set-password`", "`{ status: true }`"],
        ["`confirmPassword`", "`POST /confirm-password`", "`{ status: true }`, and the session counts as fresh"],
        ["`updateUser`", "`POST /update-user`", "`{ user }`"],
        ["`changeEmail`", "`POST /change-email`", "`{ status: true }`"],
        ["`deleteUser`", "`POST /delete-user`", "`{ status: true, outcome }`"],
        ["`deletionStatus`", "`GET /delete-user/status`", "`{ deleteAt }`"],
        ["`cancelUserDeletion`", "`POST /delete-user/cancel`", "`{ cancelled }`"],
        ["`uiConfig`", "`GET /ui-config`", "What sign-in screens may show. No secrets"],
        ["`purgeExpired`", "server only", "`{ deletedUsers, deletedTokens, more }`"],
      ],
    },
    { type: "h2", text: "Links in emails" },
    { type: "p", text: "Every link holds a 256-bit token that works once, and only its SHA-256 hash is stored. Asking again makes the earlier link stop working, except for resets: the last three reset links work until one is used, so a stranger who keeps asking can't cancel the owner's. One address gets at most five reset or verification emails in 15 minutes." },
    {
      type: "table",
      head: ["Link", "Valid for", "Where it goes"],
      rows: [
        ["Verify email", "1 hour", "`/verify-email?token=…&callbackURL=…`"],
        ["Reset password", "30 minutes", "`/reset-password/<token>`, then your form at `redirectTo?token=…`"],
        ["Delete account", "1 hour", "`/delete-user/callback?token=…&callbackURL=…`"],
      ],
    },
    { type: "p", text: "A `callbackURL` must be a path such as `/dashboard`, or a full URL on `baseURL` or a trusted origin. Anything else gives `INVALID_CALLBACK_URL`." },
    { type: "h3", text: "Links ask before they act" },
    { type: "p", text: "Company mail filters open every link. So a link that verifies an address, approves an email change or deletes an account acts at once only in the browser that asked for it, or one signed in as the same user. Anywhere else it shows a small page with a button first. Use your own page with `emailLinks: { confirmURL: \"/confirm\" }`, or change when it asks with `emailLinks.confirm`: `auto` (the default), `always` or `never`." },
    { type: "h2", text: "Password hashing" },
    { type: "p", text: "The default is scrypt with `N=2^14, r=8, p=5`, an OWASP minimum that uses 16 MiB of memory. Authward uses the runtime's native scrypt where there is one (Node.js, Bun, Deno, and Workers with `nodejs_compat`), and a slower TypeScript version elsewhere. When you change the settings, old hashes are upgraded at the next sign-in." },
    { type: "code", lang: "ts", code: hashers },
    { type: "p", text: "Pass either one as `emailAndPassword.password`." },
    { type: "callout", tone: "warn", text: "Hashing is meant to be slow: plan for about 250 ms of CPU for each password. The Cloudflare Workers free plan allows 10 ms of CPU per request, so use a paid plan there." },
    { type: "h2", text: "What attackers cannot learn" },
    {
      type: "list",
      items: [
        "Sign-in gives `INVALID_EMAIL_OR_PASSWORD` for a wrong password and for an unknown email, after the same hashing work. A lock works the same for both.",
        "While verification is required, sign-up answers the same for a taken email. With verification off it answers `USER_ALREADY_EXISTS`, so anyone can check whether an address has an account.",
        "Reset, resend and change email answer `{ status: true }` either way.",
        "A failing email callback is logged and never changes the answer.",
        "A slow mail service could give accounts away by timing. Set `advanced.waitUntil`, such as `after` from `next/server`, so emails go out after the response.",
      ],
    },
    { type: "h2", text: "Account lockout" },
    { type: "p", text: "After 10 wrong passwords in 15 minutes from one network, that network can't sign in to the email for 15 minutes. After five times as many from different networks, nobody can. A device where the user signed in before keeps a count of its own. Sign-in then answers `429 TOO_MANY_REQUESTS`, even with the right password. A successful sign-in or a password reset clears the count." },
    { type: "code", lang: "ts", code: lockout },
    { type: "p", text: "If the server can't see client IP addresses, there is one count for everyone, so set `advanced.ipAddressHeaders` for your host. Counts are kept in `rateLimit.storage`. In memory they are per server, so use the database or secondary storage on serverless." },
    { type: "h2", text: "Risky changes" },
    { type: "p", text: "`changeEmail`, `deleteUser`, linking a provider and ending other sessions need the current password, or a session confirmed within `session.freshAge` (10 minutes by default). Otherwise they answer `SESSION_NOT_FRESH`. Ask for the password, send it to `confirmPassword` and try again." },
    { type: "p", text: "With `sendVerificationEmail` set, a new email is used only once its link is opened, and the old address gets a notice. Without it, the email changes at once and is marked unverified." },
    { type: "p", text: "Set `user.changeEmail.sendChangeEmailConfirmation` and the current, verified address must approve a change first, so someone holding only a session can't move the account to their own inbox." },
    { type: "h2", text: "Deleting with a grace period" },
    { type: "p", text: "With `user.deleteUser.gracePeriod` set (1 hour to 90 days, in seconds), `deleteUser` signs the user out everywhere and keeps the account until the period ends. The user can sign in, read `deletionStatus` and call `cancelUserDeletion`. Run `auth.api.purgeExpired()` from a scheduled job to remove accounts past their date. Each step is an audit event." },
    { type: "h2", text: "Related pages" },
    { type: "list", items: ["[Two-factor](/docs/plugins/two-factor) and [passkeys](/docs/plugins/passkey) for a second step.", "[Username](/docs/plugins/username) to sign in with a name instead of an email.", "[Error codes](/docs/reference/errors#email-and-password-codes) for every answer above."] },
  ],
};
