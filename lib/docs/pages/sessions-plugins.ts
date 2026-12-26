import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { clientWith } from "./shared";

export const multiSession: DocPage = {
  slug: "plugins/multi-session",
  title: "Multiple accounts",
  description: "Keep several accounts signed in on one browser and switch between them.",
  blocks: [
    { type: "p", text: "The `multiSession` plugin lets one browser stay signed in to several accounts, like a mail app with a work and a personal account. It adds no table." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { multiSession } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [multiSession({ maximumSessions: 5 })],\n});` },
        { label: "Client", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { multiSessionClient } from "@authward/plugins/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [multiSessionClient()] });` },
      ],
    },
    { type: "h2", text: "Switch accounts" },
    { type: "p", text: "To add an account, send the user to your sign-in page while they are signed in. The new session joins the list and becomes the active one." },
    { type: "code", lang: "ts", code: `const { data } = await authClient.multiSession.listDeviceSessions();\n// data.sessions: [{ session, user }, ...], for an account menu\n\nawait authClient.multiSession.setActive({ sessionId });\nawait authClient.multiSession.revoke({ sessionId }); // sign one account out of this browser` },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [["`maximumSessions`", "`5`", "Accounts one browser can hold at once, from 1 to 10"]],
    },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`GET /multi-session/list-device-sessions`", "The live sessions this browser holds, with their users"],
        ["`POST /multi-session/set-active`", "Makes one of them the active session"],
        ["`POST /multi-session/revoke`", "Ends one of them. If it was active, the next one becomes active"],
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "Each account has a signed, httpOnly device cookie. Its name comes from a hash of the session token, so it gives nothing away.",
        "The routes act only on sessions whose signed cookies this browser sent. Any other session id, even a real one, reads as `SESSION_NOT_FOUND`.",
        "A changed or copied cookie fails its signature or its name check and is ignored. Cookies of ended sessions are deleted on the next call.",
        "`POST /sign-out` ends every session the browser holds, not only the active one.",
        "Signing in again as the same user on the same browser ends that user's older session there.",
        "Once the browser holds `maximumSessions` accounts (5 by default, at most 10), a new sign-in still works but is not added to the list.",
      ],
    },
  ],
};

export const oneTimeToken: DocPage = {
  slug: "plugins/one-time-token",
  title: "One-time tokens",
  description: "Hand a signed-in session to another app or device with a short-lived, single-use token.",
  blocks: [
    { type: "p", text: "The `oneTimeToken` plugin hands a signed-in session on to another app or device, such as from a desktop app to its web page, without sending the session itself." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { oneTimeToken } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [oneTimeToken()],\n});` },
    clientWith("oneTimeTokenClient"),
    { type: "p", text: "It adds no table." },
    { type: "h2", text: "Hand a session on" },
    { type: "code", lang: "ts", code: `// In the signed-in app. Send data.token to the other app.\nconst { data } = await authClient.oneTimeToken.generate();` },
    { type: "code", lang: "ts", code: `// In the other app, once. token is what the first app sent.\nconst { error } = await authClient.oneTimeToken.verify({ token });` },
    { type: "p", text: "If the token has to travel in a link, put it after `#`. That part of a URL is not sent to servers, so it stays out of their logs." },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`expiresIn`", "`180`", "Seconds a token works, from 30 to 900"],
        ["`serverOnly`", "`false`", "Only your server can make tokens, with `auth.api.generateOneTimeToken`"],
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "A token is 256 random bits. Only its SHA-256 hash is stored.",
        "It works once, within `expiresIn` seconds (180 by default, from 30 to 900). Two requests that race for the same token can't both win.",
        "Using it starts a new session of its own, so ending one doesn't end the other.",
        "It is refused when the session it came from has ended, when the user is banned, and while an admin is acting as the user.",
        "A wrong, used or expired token always gives the same `INVALID_TOKEN` answer, and both routes have their own rate limit.",
      ],
    },
  ],
};
