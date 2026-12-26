import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const captcha: DocPage = {
  slug: "plugins/captcha",
  title: "Captcha",
  description: "Cloudflare Turnstile, hCaptcha or reCAPTCHA where bots aim.",
  blocks: [
    { type: "p", text: "Use `captcha` when bots make fake accounts or make your app send emails and texts. Create a site at the captcha service first: it gives you a site key for the page and a secret key for the server." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { captcha } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [\n    captcha({\n      provider: "cloudflare-turnstile", // or "hcaptcha", "google-recaptcha"\n      secretKey: process.env.TURNSTILE_SECRET!,\n    }),\n  ],\n});` },
    updateDatabase("It adds an `attempts` column to `verification`."),
    { type: "p", text: "On the page, show the service's own widget. Send the token it gives you in the `x-captcha-response` header:" },
    { type: "code", lang: "ts", code: `// captchaToken comes from the captcha widget on your page.\nawait authClient.signUp.email(\n  { name, email, password },\n  { headers: { "x-captcha-response": captchaToken } },\n);` },
    { type: "h2", text: "What needs a captcha" },
    { type: "p", text: "Sign-up, password reset, guest sign-in and every code or link request always need one. Sign-in needs one only after an IP has failed three times in 15 minutes, so most people never see it. A missing token gives `CAPTCHA_REQUIRED` and a bad one `CAPTCHA_FAILED`." },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`provider`", "required", "`cloudflare-turnstile`, `hcaptcha` or `google-recaptcha`"],
      ["`secretKey`", "required", "The secret key from the service"],
      ["`minScore`", "`0.5`", "reCAPTCHA v3 only: the lowest score that passes, 0 to 1"],
      ["`endpoints`", "sign-up, reset and code requests", "Paths that always need a captcha"],
      ["`signInEndpoints`", "every sign-in path", "Paths that need one only after failures"],
      ["`failedSignInsBeforeCaptcha`", "`3`", "Failures from one IP before that. `0` means always"],
    ] },
    { type: "callout", tone: "note", text: "Counting failures needs the visitor's IP. Set [`advanced.ipAddressHeaders`](/docs/concepts/rate-limit) for your host." },
  ],
};

export const haveIBeenPwned: DocPage = {
  slug: "plugins/have-i-been-pwned",
  title: "Breached passwords",
  description: "Refuse passwords found in known data breaches.",
  blocks: [
    { type: "p", text: "Attackers try passwords from old leaks first. `haveIBeenPwned` refuses new passwords that are in the Have I Been Pwned collection." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { haveIBeenPwned } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [haveIBeenPwned()],\n});` },
    { type: "p", text: "Sign-up, password change, passwords set by admins and every reset route, plugin routes included, refuse a breached password with `PASSWORD_LEAKED`. Show the error's message in your form. There are no tables and there is no client plugin." },
    { type: "p", text: "If you use only email and password, `emailAndPassword.checkLeakedPasswords` in core does the same without a plugin." },
    { type: "h2", text: "Options" },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [
      ["`failClosed`", "`false`", "Refuse the password when the service can't be reached. By default it is allowed and a warning is logged"],
      ["`timeoutMs`", "`3000`", "Give up on the check after this many milliseconds"],
      ["`paths`", "none", "Your own routes to check, as `{ path: field }`, such as `{ \"/my/set-password\": \"password\" }`"],
    ] },
    { type: "callout", tone: "note", text: "Only the first five characters of the password's SHA-1 hash leave your server, so the service never learns the password." },
  ],
};
