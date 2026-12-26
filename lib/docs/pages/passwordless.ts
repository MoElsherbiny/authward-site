import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { clientWith, updateDatabase } from "./shared";

export const magicLink: DocPage = {
  slug: "plugins/magic-link",
  title: "Magic link",
  description: "Sign in from a link sent by email.",
  blocks: [
    { type: "p", text: "The user types their email, opens the link you send and is signed in, with no password to remember. It works alone or next to email and password." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { magicLink } from "@authward/plugins";\nimport { sendEmail } from "./email"; // your own email function\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    magicLink({ sendMagicLink: ({ email, url }) => sendEmail(email, \`Sign in: \${url}\`) }),\n  ],\n});` },
    clientWith("magicLinkClient"),
    updateDatabase("It adds an `attempts` column to `verification`."),
    { type: "h2", text: "Ask for a link" },
    { type: "code", lang: "ts", code: `const { error } = await authClient.signIn.magicLink({ email, callbackURL: "/dashboard" });\nif (!error) showMessage("Check your email.");` },
    { type: "p", text: "The link starts the session and redirects to `callbackURL`. New users go to `newUserCallbackURL` when you pass it. A link that is wrong, used or expired goes to `errorCallbackURL`, or else `callbackURL`, with `?error=invalid_token`." },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`sendMagicLink`", "required", "Sends the link. An error is logged and never shows in the answer"],
      ["`expiresIn`", "`300`", "Seconds a link works"],
      ["`maxLinksPerHour`", "`10`", "Links one address gets per hour. Past it the answer stays the same and nothing is sent"],
      ["`disableSignUp`", "`false`", "Only existing users can sign in"],
    ] },
    { type: "h2", text: "Security notes" },
    { type: "list", items: [
      "Each link works once and its token is stored as a hash.",
      "A link opened in a different browser from the one that asked for it shows a short \"Sign in on this device?\" page first. Email scanners can't use the link, and a link someone else asked for can't sign you in.",
      "Redirect URLs must be on your origin or in `trustedOrigins`. An IP can ask for three links a minute.",
      "If the account's email was never verified, its old password and other ways in are removed before the sign-in, because whoever made them never proved they own the address.",
    ] },
    { type: "p", text: "On another device than the inbox, a code is easier to type: see [Email OTP](/docs/plugins/email-otp)." },
  ],
};

export const emailOtp: DocPage = {
  slug: "plugins/email-otp",
  title: "Email OTP",
  description: "Sign in, verify an email or reset a password with an emailed code.",
  blocks: [
    { type: "p", text: "A one-time code (OTP) by email does the same as a [magic link](/docs/plugins/magic-link), but the user types it, so it also works when the email is on another device." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { emailOtp } from "@authward/plugins";\nimport { sendEmail } from "./email"; // your own email function\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    emailOtp({\n      sendVerificationOTP: ({ email, otp }) => sendEmail(email, \`Your code: \${otp}\`),\n    }),\n  ],\n});` },
    clientWith("emailOtpClient"),
    updateDatabase("It adds an `attempts` column to `verification`."),
    { type: "h2", text: "Sign in with a code" },
    { type: "code", lang: "ts", code: `await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });\n\n// The user types the code from the email into your page.\nconst { error } = await authClient.signIn.emailOtp({ email, otp: "482913" });` },
    { type: "table", head: ["Method", "What it does"], rows: [
      ["`emailOtp.sendVerificationOtp({ email, type })`", "Sends a code for `sign-in`, `email-verification` or `forget-password`"],
      ["`signIn.emailOtp({ email, otp, name })`", "Signs in, creating the user unless `disableSignUp` is set"],
      ["`emailOtp.verifyEmail({ email, otp })`", "Marks the email as verified"],
      ["`emailOtp.resetPassword({ email, otp, password })`", "Sets a new password and ends other sessions"],
    ] },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`sendVerificationOTP`", "required", "Sends the code. It gets `email`, `otp` and `type`"],
      ["`otpLength`", "`6`", "Digits in a code, 6 to 8"],
      ["`expiresIn`", "`300`", "Seconds a code works"],
      ["`allowedAttempts`", "`3`", "Wrong tries before the code is deleted"],
      ["`maxCodesPerHour`", "`10`", "Codes one address gets per hour"],
      ["`disableSignUp`", "`false`", "Only existing users can sign in"],
    ] },
    { type: "h2", text: "Security notes" },
    { type: "list", items: [
      "Codes are hashed, work once and expire. A wrong code gives `INVALID_OTP`, and `TOO_MANY_ATTEMPTS` once the code is deleted.",
      "Wrong codes also count per address across new codes, with the [lockout](/docs/concepts/email-password#account-lockout) settings.",
      "Asking for a code never shows whether an account exists. Set `advanced.waitUntil` so the answer never waits for the email.",
    ] },
  ],
};

export const phoneNumber: DocPage = {
  slug: "plugins/phone-number",
  title: "Phone number",
  description: "Sign in and reset passwords with texted codes.",
  blocks: [
    { type: "p", text: "`phoneNumber` signs people in with a code sent by text message or WhatsApp. You need an account at an SMS provider: senders for Twilio, Vonage and MessageBird are included." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { phoneNumber, twilioSms } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    phoneNumber({\n      sms: twilioSms({ accountSid, authToken, from: "+15550100" }), // or vonageSms, messageBirdSms\n      allowedCountries: ["US", "CA", "GB"], // set this in production\n      // Lets a new number make an account\n      signUpOnVerification: { getTempEmail: (n) => \`\${n.slice(1)}@phone.example.com\` },\n    }),\n  ],\n});` },
    clientWith("phoneNumberClient"),
    updateDatabase("It adds `phoneNumber` and `phoneNumberVerified` to the user, and an `attempts` column to `verification`."),
    { type: "p", text: "While you develop, `sms: consoleSms(console.log)` prints the text instead of sending it. It refuses to run in production." },
    { type: "h2", text: "Sign in with a code" },
    { type: "code", lang: "ts", code: `await authClient.phoneNumber.sendOtp({ phoneNumber: "+14155550123" });\nawait authClient.phoneNumber.verify({ phoneNumber: "+14155550123", code });` },
    { type: "table", head: ["Method", "What it does"], rows: [
      ["`phoneNumber.sendOtp({ phoneNumber })`", "Texts a code"],
      ["`phoneNumber.verify({ phoneNumber, code })`", "Verifies the number, then signs in or adds it to the signed-in account"],
      ["`signIn.phoneNumber({ phoneNumber, password })`", "Signs in with a verified number"],
      ["`phoneNumber.requestPasswordReset({ phoneNumber })`", "Texts a reset code"],
      ["`phoneNumber.resetPassword({ phoneNumber, otp, newPassword })`", "Sets a new password"],
    ] },
    { type: "p", text: "Numbers are stored in E.164 form, such as `+14155550123`. `normalizePhoneNumber` does the same in your own code." },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`sms`", "this or `sendOTP`", "A ready-made sender. `twilioSms({ channel: \"whatsapp\" })` sends through WhatsApp"],
      ["`sendOTP`", "this or `sms`", "Sends the code your own way"],
      ["`allowedCountries`", "everywhere", "Two-letter country codes such as `US`, or prefixes such as `+49`"],
      ["`signUpOnVerification`", "off", "Makes an account for an unknown number. Without it, unknown numbers can't sign in"],
      ["`message`", "English text", "`(code) => string`, the text that `sms` sends"],
      ["`otpLength`", "`6`", "Digits in a code, 6 to 8"],
      ["`expiresIn`", "`300`", "Seconds a code works"],
      ["`allowedAttempts`", "`3`", "Wrong tries before the code is deleted"],
      ["`maxCodesPerHour`", "`5`", "Codes one number gets per hour, two-factor texts included"],
      ["`maxCodesPerUserPerHour`", "`10`", "Codes one user may send per hour, to any number"],
      ["`maxCodesPerHourOverall`", "no limit", "Codes the whole app sends per hour"],
      ["`validatePhoneNumber`", "none", "Your own check, such as a carrier lookup"],
    ] },
    { type: "callout", tone: "warn", text: "Texts cost money, and attackers earn from texts to numbers they rent. List the countries you serve in `allowedCountries`. An attacker can also use up `maxCodesPerHourOverall` and stop codes for everyone, so set it well above your busiest hour." },
  ],
};

export const anonymous: DocPage = {
  slug: "plugins/anonymous",
  title: "Anonymous",
  description: "Guest sessions that become a real account at sign-up.",
  blocks: [
    { type: "p", text: "Let people try your app or fill a cart before they make an account. A guest is a real user with a session, so your own tables can point at them." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { anonymous } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    anonymous({\n      onLinkAccount: ({ anonymousUser, newUser }) => moveCart(anonymousUser.id, newUser.id),\n    }),\n  ],\n});` },
    clientWith("anonymousClient"),
    updateDatabase("It adds an `isAnonymous` field to the user."),
    { type: "code", lang: "ts", code: `await authClient.signIn.anonymous(); // a guest session, no details asked` },
    { type: "h2", text: "When a guest makes an account" },
    { type: "list", items: [
      "When the guest signs up with an email or signs in, `onLinkAccount` runs and the guest user is deleted. Move their data there. If it throws, the error is logged and the guest is kept.",
      "When the guest verifies a phone number, links a provider or adds a passkey, the guest becomes a real user in place. `onLinkAccount` doesn't run.",
      "Guests can't change how their account signs in, such as the email or password. Those calls answer `ANONYMOUS_NOT_ALLOWED`.",
    ] },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`onLinkAccount`", "none", "Moves the guest's data to the new account"],
      ["`disableDeleteAnonymousUser`", "`false`", "Keeps the guest user after linking"],
      ["`generateName`", "`Anonymous`", "A function that names new guests"],
      ["`emailDomainName`", "`anonymous.invalid`", "The domain of the placeholder email"],
      ["`blockedPaths`", "none", "More routes guests may not call, such as `/organization/*`"],
    ] },
  ],
};

export const lastLoginMethod: DocPage = {
  slug: "plugins/last-login-method",
  title: "Last login method",
  description: "Show the way the user last signed in first.",
  blocks: [
    { type: "p", text: "People forget whether they used Google, GitHub or a password, and end up with two accounts. This plugin remembers the last method, so your sign-in page can show that button first." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { lastLoginMethod } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [lastLoginMethod()],\n});` },
    { type: "code", lang: "ts", filename: "sign-in.ts", code: `import { getLastLoginMethod } from "@authward/plugins/client";\n\ngetLastLoginMethod(); // "github", "magic-link", "email" or null` },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`maxAgeDays`", "`30`", "Days the cookie lasts"],
      ["`storeInDatabase`", "`false`", "Also keeps it on the user as `lastLoginMethod`. Update your database after turning it on"],
    ] },
    { type: "callout", tone: "note", text: "The method is kept in a cookie that scripts can read. It holds no secret." },
  ],
};
