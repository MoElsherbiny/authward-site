import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const webhooksPage: DocPage = {
  slug: "plugins/webhooks",
  title: "Webhooks",
  description: "Send signed auth events to your other services, with retries, a dead-letter list and replay.",
  blocks: [
    { type: "p", text: "The `webhooks` plugin sends auth events, such as a new user, a sign-in or a revoked session, to your endpoints as signed HTTP requests. Signatures follow [Standard Webhooks](https://www.standardwebhooks.com), so existing verifier libraries work too. A slow or broken endpoint never slows sign-in down." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { webhooks } from "@authward/plugins";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [webhooks()],\n});\n\n// Once, from an admin page or a script. The secret is shown only here.\nconst { secret } = await auth.api.createWebhookEndpoint({\n  body: { url: "https://crm.example.com/hooks/auth", events: ["user.*"] },\n});` },
        { label: "Receiver", lang: "ts", filename: "route.ts", code: `import { verifyWebhook } from "@authward/plugins";\n\nexport async function POST(request: Request) {\n  const body = await request.text();\n  const valid = await verifyWebhook(process.env.AUTH_WEBHOOK_SECRET ?? "", {\n    headers: request.headers,\n    body,\n  });\n  if (!valid) return new Response("Invalid signature", { status: 401 });\n  const event = JSON.parse(body); // skip event.id if you have seen it\n  return new Response(null, { status: 204 });\n}` },
        { label: "Cron", lang: "ts", filename: "scheduled.ts", code: `// Every minute: sends the deliveries whose retry is due.\nlet more = true;\nwhile (more) ({ more } = await auth.api.processWebhookDeliveries({ body: { limit: 50 } }));` },
      ],
    },
    updateDatabase("It adds the `webhookEndpoint` and `webhookDelivery` tables."),
    { type: "p", text: "`events` takes exact types, prefixes such as `user.*`, or `*`. The [event list](/docs/reference/events) names them all." },
    { type: "h2", text: "How a delivery works" },
    {
      type: "steps",
      items: [
        { title: "An event happens", text: "Each enabled endpoint whose events match gets one delivery, sent in the background. On serverless hosts, set `advanced.waitUntil`." },
        { title: "The endpoint answers", text: "A `2xx` marks it succeeded. A timeout, network error, redirect or other status schedules a retry." },
        { title: "Retries back off", text: "After 30 seconds, 2 minutes, 10 minutes, 1 hour, 6 hours and 24 hours by default. Due retries ride along with later events, so a quiet app also needs the cron job." },
        { title: "Dead, then replay", text: "After the last retry the delivery is dead. List it and replay it with the same `webhook-id`. After 20 dead deliveries in a row the endpoint is turned off." },
      ],
    },
    { type: "h2", text: "Verify in any language" },
    { type: "p", text: "The signature is HMAC-SHA-256, keyed with the base64-decoded part of the secret after `whsec_`, over `webhook-id`, a dot, `webhook-timestamp`, a dot and the raw body, sent as `v1,<base64>`. Refuse timestamps more than 5 minutes away. In Python:" },
    {
      type: "code",
      lang: "txt",
      filename: "verify.py",
      code: `key = base64.b64decode(secret.removeprefix("whsec_"))\ncontent = f"{msg_id}.{timestamp}.".encode() + body\nexpected = base64.b64encode(hmac.new(key, content, hashlib.sha256).digest()).decode()\nvalid = any(\n    part.startswith("v1,") and hmac.compare_digest(part[3:], expected)\n    for part in signature_header.split(" ")\n)`,
    },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`retrySchedule`", "30 s to 24 h, six steps", "Seconds before each retry"],
        ["`timeout`", "`10000`", "Milliseconds to wait for an answer"],
        ["`disableAfter`", "`20`", "Dead deliveries in a row that turn an endpoint off, or `false`"],
        ["`maximumEndpoints`", "`10`", "Endpoints the app, and each organization, may have"],
        ["`allowedHosts`", "any public host", "Host names endpoints may use, with their subdomains"],
        ["`allowLocalhost`", "`false`", "Also allow `http://localhost`, for development"],
        ["`includeClientInfo`", "`false`", "Send the client's IP address and user agent"],
        ["`resolveHost`", "the system's DNS", "Looks up a host before each delivery. `null` skips it"],
        ["`fetch`", "the auth's `fetch`", "The fetch deliveries use, such as one behind a proxy"],
        ["`retentionDays`", "`30`", "Days to keep finished deliveries"],
      ],
    },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`createWebhookEndpoint`", "Adds an endpoint for the app, or one organization, and returns its secret once."],
        ["`listWebhookEndpoints`, `updateWebhookEndpoint`, `deleteWebhookEndpoint`", "Manage endpoints: URL, events, description, on or off."],
        ["`rotateWebhookSecret`", "A new secret. The old one keeps signing for 24 hours."],
        ["`listWebhookDeliveries`, `replayWebhookDelivery`", "See attempts and the last reason, and send one again."],
        ["`processWebhookDeliveries`", "Sends due retries. Call it from a cron job."],
      ],
    },
    { type: "callout", tone: "note", text: "Every route is server only, called as `auth.api.<name>`. None is reachable over HTTP." },
    { type: "h2", text: "Security" },
    {
      type: "list",
      items: [
        "Only public `https` host names: no IP addresses, `localhost`, private suffixes, user names or custom ports. Checked when saved and before every send.",
        "The host is looked up before each delivery, and one that points at a private address is refused. A name can still change right after the lookup, so if your server can reach an internal network, pass a `fetch` that goes through an egress proxy.",
        "Redirects are refused, so a public URL can't bounce the request inside your network.",
        "Secrets are encrypted with your auth secret, shown once and never returned again.",
        "The receiver's answer is discarded unread. Only the status code and a short reason are stored.",
        "The client IP address and user agent are left out unless you set `includeClientInfo`.",
        "An organization's endpoint gets only that organization's events, and an id from one organization never reaches another's endpoints.",
        "Two workers never send the same attempt twice: each claims the delivery before it sends.",
      ],
    },
  ],
};
