import type { DocPage } from "../types";

export const observability: DocPage = {
  slug: "concepts/observability",
  title: "Logs, traces and metrics",
  description: "Redacted logs, request ids, OpenTelemetry traces and metrics, and health checks.",
  blocks: [
    { type: "p", text: "Authward tells you what it is doing without leaking what it protects. Logs are redacted before they leave the library, traces and metrics carry no personal data, and two health endpoints answer your load balancer." },
    { type: "h2", text: "Logs" },
    { type: "code", lang: "ts", code: `createAuth({\n  logger: { level: "info", format: "json" },\n});` },
    {
      type: "table",
      head: ["Option", "What it does"],
      rows: [
        ["`level`", "`debug`, `info`, `warn` (default) or `error`"],
        ["`format`", "`pretty` (default) or `json`, one object per line. Ignored when `log` is set"],
        ["`log`", "Your own sink, such as pino: `(level, message, data) => void`"],
        ["`disabled`", "Turns logging off"],
      ],
    },
    { type: "p", text: "Every line is redacted before it reaches the sink, including one of your own:" },
    {
      type: "list",
      items: [
        "Fields named like secrets become `[REDACTED]` at any depth: `password`, `token`, `secret`, `cookie`, `authorization`, `code`, `otp`, `hash`, `key`, `signature` and more.",
        "Emails in any text keep only their first letter and domain: `m***@example.com`.",
        "JWTs and `Bearer` or `Basic` credentials inside text are cut out.",
        "Errors keep their name and message, never their cause or stack.",
      ],
    },
    { type: "p", text: "A test runs a whole account lifecycle at `debug` level, with hooks that log every raw request and response, and checks that no password, session token, reset token or full email reaches a log line. `redact` and `redactText` are exported for your own logs." },
    { type: "h3", text: "Request ids" },
    { type: "p", text: "Each request gets an id, taken from the `x-request-id` header your proxy sets or made fresh, and sent back in the response. Log lines about a failed request carry it as `requestId`. An incoming id is used only when it is 1 to 128 letters, digits or `._:-`, so a forged header can't write into your logs. Change the header with `advanced.requestIdHeader`." },
    { type: "h2", text: "Traces and metrics" },
    { type: "p", text: "Pass an OpenTelemetry tracer and meter. Authward has no OpenTelemetry dependency, so any version of `@opentelemetry/api` works." },
    { type: "code", lang: "ts", code: `import { metrics, trace } from "@opentelemetry/api";\n\ncreateAuth({\n  telemetry: {\n    tracer: trace.getTracer("authward"),\n    meter: metrics.getMeter("authward"),\n  },\n});` },
    {
      type: "table",
      head: ["Signal", "Name", "Attributes"],
      rows: [
        ["Span", "`authward POST /sign-in/email`", "method, route, status, error code"],
        ["Span", "`authward db.findOne user`", "operation, table, adapter"],
        ["Counter", "`authward.requests`", "method, route, status, error code"],
        ["Histogram", "`authward.request.duration`", "the same, in milliseconds"],
        ["Counter", "`authward.sign_ins`", "result, method, reason"],
      ],
    },
    { type: "p", text: "Spans never hold user ids, emails, tokens or query values, and every metric attribute has a small fixed set of values. Turn database spans off with `telemetry.traceDatabase: false`." },
    { type: "h3", text: "Dashboards and alerts" },
    {
      type: "list",
      items: [
        "Sign-in success rate: `sign_ins` with `result=\"succeeded\"` over all `sign_ins`. A sudden drop often means a broken provider or a bad deploy.",
        "Failures by method: a jump in `email-password` failures often means someone is trying passwords leaked from other sites. A jump in one provider often means a wrong or expired client secret.",
        "Latency: the 95th percentile of `request.duration` by route. Password routes are slower by design.",
        "Alert on a burst of `requests` with `status=\"429\"`, which means rate limits are being hit.",
      ],
    },
    { type: "h2", text: "Health checks" },
    {
      type: "table",
      head: ["Endpoint", "Use it for", "Answer"],
      rows: [
        ["`GET /ok`", "Liveness", "`{ ok: true }`, touching nothing"],
        ["`GET /ready`", "Readiness", "`200` when the database answers, `503` otherwise, with each check named"],
      ],
    },
    { type: "p", text: "`/ready` reads at most one row, with a 3 second limit per dependency. Failure reasons go to the server log, never to the response." },
  ],
};

export const devtools: DocPage = {
  slug: "reference/devtools",
  title: "Devtools panel",
  description: "See your session, cookies, plugins and latest security events while you build.",
  blocks: [
    { type: "p", text: "`@authward/devtools` shows what Authward knows about you during development: your session, the Authward cookies scripts can read, the plugins in `createAuth` and your latest security events, such as `sign-in.failed` with its reason." },
    { type: "code", lang: "bash", code: "npm install -D @authward/devtools" },
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { devtools } from "@authward/devtools";\nimport { twoFactor } from "@authward/plugins";\n\nexport const auth = createAuth({\n  plugins: [twoFactor(), devtools()],\n});` },
        { label: "Browser", lang: "ts", filename: "main.ts", code: `if (import.meta.env.DEV) {\n  const { mountDevtools } = await import("@authward/devtools/panel");\n  mountDevtools();\n}` },
      ],
    },
    { type: "p", text: "An **Auth** button appears in the bottom right corner. It opens the panel, Escape closes it, and **Refresh** loads the state again." },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`enabled`", "on only when `NODE_ENV` is `development`", "Serve `GET /devtools/state` and keep events. Off answers 404."],
        ["`maxEvents`", "`50`", "Events kept for each user, from 1 to 500."],
        ["`baseURL`, `basePath`", "this page, `/api/auth`", "Where the panel finds your auth server."],
        ["`side`, `open`", "`right`, `false`", "Which corner, and whether it starts open."],
        ["`target`", "`document.body`", "Where to add the panel."],
      ],
    },
    { type: "p", text: "`mountDevtools` returns `{ open, close, refresh, unmount }`." },
    { type: "h2", text: "Security" },
    {
      type: "list",
      items: [
        "Off in production unless you turn it on. When off, the route answers 404 and no events are kept.",
        "The route needs a session and returns only the caller's own session and events, with `Cache-Control: no-store`. It never returns a token, password hash or secret.",
        "The panel lives in a shadow root and shows every value as plain text, so event details can't inject markup.",
        "The session cookie is `httpOnly`, so the panel can't read it. Only the names of readable Authward cookies are listed, never their values.",
      ],
    },
    { type: "p", text: "For production checks, run [`npx @authward/cli doctor`](/docs/reference/cli#doctor)." },
  ],
};
