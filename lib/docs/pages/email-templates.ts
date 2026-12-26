import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const emailTemplatesPage: DocPage = {
  slug: "plugins/email-templates",
  title: "Email templates",
  description: "Thirteen auth emails in English and Arabic, sent with Resend, Postmark, SendGrid, SES, Cloudflare or SMTP.",
  blocks: [
    { type: "p", text: "`@authward/email-templates` renders every auth email in the reader's language, as a subject, an HTML body and a text body, and sends it with the provider you already use. English and Arabic ship with it, and you can add a language one email at a time. The templates are plain functions, so they run on Node.js, Bun, Deno, Workers and the edge with no React dependency." },
    installTabs("@authward/email-templates"),
    {
      type: "tabs",
      tabs: [
        { label: "Setup", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { authEmails, limitPerRecipient, resendSender } from "@authward/email-templates";\nimport { magicLink } from "@authward/plugins";\n\nconst emails = authEmails({\n  appName: "Acme",\n  from: "Acme <no-reply@acme.com>",\n  send: limitPerRecipient(resendSender({ apiKey: process.env.RESEND_API_KEY! })),\n  trustedOrigins: ["https://acme.com"],\n});\n\nexport const auth = createAuth({\n  // ...\n  emailAndPassword: {\n    enabled: true,\n    sendResetPassword: emails.sendResetPassword,\n    sendSecurityNotice: emails.sendSecurityNotice,\n  },\n  emailVerification: { sendVerificationEmail: emails.sendVerificationEmail },\n  plugins: [magicLink({ sendMagicLink: emails.sendMagicLink })],\n});` },
        { label: "Render one", lang: "ts", filename: "preview.ts", code: `import { renderEmail } from "@authward/email-templates";\n\nconst { subject, html, text } = renderEmail(\n  "otp",\n  { code: "482913", minutes: 5 },\n  { appName: "Acme", locale: "ar", brand: { color: "#0f62fe" } },\n);` },
        { label: "Workers", lang: "ts", filename: "worker.ts", code: `import { authEmails, cloudflareBindingSender } from "@authward/email-templates";\n\n// The send_email binding needs no API key.\nconst emails = authEmails({\n  appName: "Acme",\n  from: "no-reply@acme.com",\n  send: cloudflareBindingSender(env.EMAIL),\n});` },
      ],
    },
    { type: "p", text: "Pass only the callbacks of the features you use. `from` must be on a domain your provider has verified. To check your setup, ask for a password reset for your own address." },
    { type: "h2", text: "The emails" },
    {
      type: "table",
      head: ["Email", "Callback"],
      rows: [
        ["Verify email", "`sendVerificationEmail`"],
        ["Magic link", "`sendMagicLink`"],
        ["One-time code", "`sendVerificationOTP`"],
        ["Password reset", "`sendResetPassword`"],
        ["Organization invitation", "`sendInvitationEmail`"],
        ["New sign-in on a device", "`sendNewDeviceAlert`"],
        ["Password changed, email change requested, email changed, account linked, account unlinked", "`sendSecurityNotice`"],
        ["Confirm deleting the account", "`sendDeleteAccountVerification`"],
        ["Account deleted", "`sendAccountDeleted`"],
      ],
    },
    { type: "p", text: "Two callbacks are not Authward options, so call them yourself: `sendAccountDeleted` from `user.deleteUser.afterDelete`, and `sendNewDeviceAlert` from your own code." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`appName`", "required", "Your product name, in subjects and the footer"],
        ["`from`", "required", "The sender, as `address` or `Name <address>`"],
        ["`send`", "required", "One of the [senders](/docs/plugins/email-templates#senders)"],
        ["`replyTo`", "none", "Where replies go"],
        ["`locale`", "`Accept-Language`, then English", "A language code, or a function that picks one per email"],
        ["`locales`", "none", "Languages made with `defineLocale`"],
        ["`brand`", "near-black, no logo", "`{ color, logoUrl }`"],
        ["`trustedOrigins`", "any `https` address", "When set, links to anywhere else are refused"],
        ["`expiresIn`", "Authward's defaults", "Minutes each link works, as the emails state it. Match your own settings"],
      ],
    },
    { type: "h2", text: "Languages" },
    { type: "p", text: "The language comes from the request's `Accept-Language` header, then English. Pass `locale: \"ar\"` to fix it, or a function to choose per reader. Arabic emails are right to left, with codes and links kept left to right so they read correctly." },
    {
      type: "code",
      lang: "ts",
      filename: "fr.ts",
      code: `import { authEmails, defineLocale, en } from "@authward/email-templates";\n\nconst fr = defineLocale({\n  code: "fr",\n  dir: "ltr",\n  messages: {\n    common: { greeting: "Bonjour {name},", greetingNoName: "Bonjour," },\n    emails: { otp: { ...en.messages.emails.otp, subject: "{code} est votre code {appName}" } },\n  },\n});\n\nauthEmails({ ...options, locales: [fr] }); // every other string falls back to English`,
    },
    { type: "h2", text: "Senders" },
    {
      type: "table",
      head: ["Sender", "Provider"],
      rows: [
        ["`resendSender`", "Resend"],
        ["`postmarkSender`", "Postmark, transactional stream"],
        ["`sendgridSender`", "SendGrid v3"],
        ["`sesSender`", "Amazon SES v2, signed with SigV4, no AWS SDK"],
        ["`cloudflareEmailSender`", "Cloudflare Email Service REST API"],
        ["`cloudflareBindingSender`", "Cloudflare Workers `send_email` binding"],
        ["`nodemailerSender`", "Any SMTP server through Nodemailer (Node.js)"],
      ],
    },
    { type: "p", text: "Every sender is `(message) => Promise<void>`, so you can write your own. SMS and WhatsApp senders for Twilio, Vonage and MessageBird come with the phone number plugin." },
    { type: "h2", text: "Security" },
    {
      type: "list",
      items: [
        "Names and other values are stripped of control characters, line breaks and bidirectional overrides, cut to 120 characters and HTML-escaped.",
        "Links must be `https` (http only for localhost), with no user name or password. Set `trustedOrigins` and any other origin is refused.",
        "Senders take one recipient and refuse line breaks in the subject or headers, and headers such as `Bcc`.",
        "`limitPerRecipient` caps emails per address, 5 an hour by default, and drops extras quietly so responses never show which addresses have accounts. It counts per server process, so keep the rate limits on too.",
        "A failed send throws `EMAIL_SEND_FAILED` with only the provider name and status. Provider replies and API keys never reach errors or logs.",
        "HTTP senders don't follow redirects, so your key can't be bounced to another host.",
      ],
    },
  ],
};
