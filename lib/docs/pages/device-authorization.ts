import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const deviceAuthorization: DocPage = {
  slug: "plugins/device-authorization",
  title: "Device sign-in",
  description: "Sign in a CLI, TV app or smart device by typing a short code on your site.",
  blocks: [
    { type: "p", text: "The `deviceAuthorization` plugin is the OAuth 2.0 device authorization grant (RFC 8628). The device shows a short code such as `WDJB-MJHT`, the user types it on your approval page while signed in, and the device gets a session token it sends as `Authorization: Bearer`." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { deviceAuthorization } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  session: { bearer: true }, // required: the device sends its token as a header\n  plugins: [\n    deviceAuthorization({\n      clients: { "acme-cli": { name: "Acme CLI" } },\n      verificationURI: "/device",\n    }),\n  ],\n});` },
        { label: "Client", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { deviceAuthorizationClient } from "@authward/plugins/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [deviceAuthorizationClient()] });` },
      ],
    },
    updateDatabase("It adds a `deviceCode` table."),
    { type: "h2", text: "On the device" },
    { type: "p", text: "A CLI needs nothing but `fetch`. It asks for a code, shows it, and polls until the user has decided:" },
    { type: "code", lang: "ts", filename: "cli.ts", code: `const server = "https://your-app.com/api/auth";\nconst post = async (path: string, fields: Record<string, string>) => {\n  const response = await fetch(server + path, { method: "POST", body: new URLSearchParams(fields) });\n  return response.json();\n};\n\nconst start = await post("/device/code", { client_id: "acme-cli" });\nconsole.log(\`Open \${start.verification_uri} and enter \${start.user_code}\`);\n\nlet interval: number = start.interval;\nlet token: string | undefined;\nwhile (!token) {\n  await new Promise((resolve) => setTimeout(resolve, interval * 1000));\n  const answer = await post("/device/token", {\n    grant_type: "urn:ietf:params:oauth:grant-type:device_code",\n    device_code: start.device_code,\n    client_id: "acme-cli",\n  });\n  if (answer.error === "slow_down") interval = answer.interval;\n  else if (answer.error && answer.error !== "authorization_pending") throw new Error(answer.error);\n  token = answer.access_token;\n}\n// Keep the token somewhere safe, and send it as "Authorization: Bearer <token>".` },
    { type: "h2", text: "Your approval page" },
    { type: "p", text: "It lives at `verificationURI`. Ask for the code, show what it is for, and let the signed-in user decide:" },
    { type: "code", lang: "ts", code: `const { data } = await authClient.device({ query: { user_code: userCode } });\n// Show data.clientName, data.requestedAt and data.ipAddress, then on a click:\nawait authClient.device.approve({ userCode }); // or authClient.device.deny({ userCode })` },
    { type: "p", text: "`<DeviceApproval />` in the [prebuilt screens](/docs/ui/components) has this page. When it opens with `?user_code=` filled in, still ask the user to compare the code with the one on the device." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`clients`", "required", "The apps that may start a sign-in, by client id, with a name"],
        ["`verificationURI`", "required", "Your approval page: a path such as `/device`, or an https URL"],
        ["`expiresIn`", "`600`", "Seconds a code works, from 60 to 1800"],
        ["`interval`", "`5`", "Seconds between polls, from 1 to 60"],
        ["`requireRecentSignIn`", "`true`", "Approving needs a recent sign-in or second factor"],
      ],
    },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`POST /device/code`", "The device starts a sign-in for a listed client."],
        ["`POST /device/token`", "The device polls: pending, slow down, denied, expired, or the token."],
        ["`GET /device`", "Your page shows which app is asking, for a signed-in user."],
        ["`POST /device/approve`", "The signed-in user approves the sign-in."],
        ["`POST /device/deny`", "The signed-in user turns it down."],
      ],
    },
    { type: "h2", text: "How it stays safe" },
    {
      type: "list",
      items: [
        "Only client ids listed in `clients` can start a sign-in. The token is a normal session, so list only your own apps.",
        "Both codes are stored only as hashes, the short one keyed with your secret. A code works once and expires in 10 minutes by default.",
        "A code is bound to its client. Polling too fast gives `slow_down` and a longer wait, and every route has a rate limit.",
        "Approving needs a signed-in user and is refused while an admin acts as someone else. A user banned after approving gets no token.",
        "Someone could send a user a real code of their own. Show the app's name and when and where the request was made, and ask whether the user started it just now on the device in front of them.",
      ],
    },
    { type: "callout", tone: "note", text: "For third-party apps that need narrow scopes, use the [OpenID Connect provider](/docs/plugins/oidc-provider)." },
  ],
};
