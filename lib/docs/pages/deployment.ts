import type { DocPage } from "../types";

export const deploymentPage: DocPage = {
  slug: "guides/deployment-and-proxies",
  title: "Deployment and proxies",
  description: "Configure Authward behind Vercel, Cloudflare, Fly.io, Nginx, Caddy and AWS ALB without breaking cookies, CSRF, rate limits or OAuth.",
  blocks: [
    { type: "p", text: "How to deploy Authward behind a reverse proxy, CDN or serverless platform with safe cookies, accurate rate limiting, clean CORS and reliable background emails." },
    { type: "h2", text: "Four production essentials" },
    {
      type: "list",
      ordered: true,
      items: [
        "**`AUTH_SECRET`:** generate a 32+ character secret with `npx @authward/cli secret` and store it in your host's secret manager.",
        "**`baseURL` (or `AUTH_URL`):** set your exact public HTTPS origin (such as `https://app.example.com`). Behind TLS-terminating proxies your app sees `http://`, so `baseURL` ensures `__Host-` `Secure` cookies and HTTPS links.",
        "**`advanced.ipAddressHeaders` (and `trustedProxies`):** name the header your host overwrites with the client IP so rate limits count per visitor.",
        "**Shared storage:** on serverless or multi-instance hosts, set `rateLimit: { storage: \"database\" }` or connect [Redis](/docs/guides/shared-storage) / [Durable Objects](/docs/integrations/cloudflare-workers).",
      ],
    },
    { type: "p", text: "Run `npx @authward/cli doctor --production` in CI with your deployment settings to verify before shipping." },
    { type: "h2", text: "Client IP headers by platform" },
    { type: "p", text: "`CLIENT_IP_HEADERS` from `@authward/core` provides the header for managed hosts. Never list a header clients can forge, and block direct traffic that bypasses your proxy." },
    {
      type: "table",
      head: ["Platform", "`advanced.ipAddressHeaders`", "`trustedProxies`"],
      rows: [
        ["Vercel", "`CLIENT_IP_HEADERS.vercel`", "default (`1`)"],
        ["Cloudflare Workers / CDN / Tunnel", "`CLIENT_IP_HEADERS.cloudflare`", "default (`1`)"],
        ["Fly.io", "`CLIENT_IP_HEADERS.fly`", "default (`1`)"],
        ["Netlify", "`CLIENT_IP_HEADERS.netlify`", "default (`1`)"],
        ["AWS CloudFront", "`CLIENT_IP_HEADERS.cloudfront`", "default (`1`)"],
        ["Nginx / Caddy (single proxy)", "`[\"x-real-ip\"]`", "default (`1`)"],
        ["AWS ALB (single proxy)", "`[\"x-forwarded-for\"]`", "`1` (or your VPC CIDR)"],
        ["CDN + load balancer (2+ hops)", "`[\"x-forwarded-for\"]`", "`2` or proxy IP/CIDR ranges"],
      ],
    },
    {
      type: "code",
      lang: "ts",
      filename: "auth.ts",
      code: `import { CLIENT_IP_HEADERS, createAuth } from "@authward/core";

export const auth = createAuth({
  database,
  baseURL: "https://app.example.com",
  advanced: {
    ipAddressHeaders: CLIENT_IP_HEADERS.vercel,
    // Behind chained proxies using x-forwarded-for instead:
    // ipAddressHeaders: ["x-forwarded-for"],
    // trustedProxies: ["10.0.0.0/8", "172.16.0.0/12"],
  },
});`,
    },
    { type: "h2", text: "Platform recipes" },
    {
      type: "tabs",
      tabs: [
        {
          label: "Vercel",
          lang: "ts",
          filename: "lib/auth.ts",
          code: `import { CLIENT_IP_HEADERS, createAuth } from "@authward/core";
import { waitUntil } from "@vercel/functions";

export const auth = createAuth({
  database,
  baseURL: process.env.AUTH_URL,
  advanced: {
    ipAddressHeaders: CLIENT_IP_HEADERS.vercel,
    waitUntil, // or \`after\` from "next/server" in Next.js App Router
  },
  rateLimit: { storage: "database" },
});`,
        },
        {
          label: "Cloudflare",
          lang: "ts",
          filename: "worker.ts",
          code: `import { CLIENT_IP_HEADERS, createAuth } from "@authward/core";
import { waitUntil } from "cloudflare:workers";

export const auth = createAuth({
  database,
  baseURL: "https://app.example.com",
  advanced: {
    ipAddressHeaders: CLIENT_IP_HEADERS.cloudflare,
    waitUntil,
  },
});`,
        },
        {
          label: "Nginx",
          lang: "txt",
          filename: "nginx.conf",
          code: `server {
  listen 443 ssl http2;
  server_name app.example.com;
  add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}`,
        },
        {
          label: "Caddy",
          lang: "txt",
          filename: "Caddyfile",
          code: `app.example.com {
  header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Real-IP {remote_host}
  }
}`,
        },
      ],
    },
    {
      type: "list",
      items: [
        "**Cloudflare Workers & Tunnel:** enable `nodejs_compat` in `wrangler.jsonc` for native scrypt, and use [`@authward/workers`](/docs/integrations/cloudflare-workers) for D1 and Durable Objects. Behind `cloudflared`, restrict the origin so only the tunnel can reach it.",
        "**Fly.io:** use `CLIENT_IP_HEADERS.fly`, store `AUTH_SECRET` via `fly secrets set`, and back multiple Machines with database or [Redis](/docs/guides/shared-storage) storage.",
        "**Nginx / Caddy + `@authward/node`:** use `ipAddressHeaders: [\"x-real-ip\"]` and pass `{ trustProxy: true }` to `toNodeHandler` only when traffic cannot bypass your proxy.",
        "**AWS ALB:** restrict the security group to the ALB, point target health checks at `GET /api/auth/ok` or `/api/auth/ready`, and use `trustedProxies: 2` (or `CLIENT_IP_HEADERS.cloudfront` with an origin secret header) behind CloudFront.",
      ],
    },
    { type: "h2", text: "Subdomains, cross-site apps and CORS" },
    { type: "p", text: "When your frontend runs on `https://app.example.com` and Authward on `https://api.example.com`, add the frontend to `trustedOrigins`, enable `advanced.crossSubDomainCookies` with `domain: \"example.com\"`, and configure CORS middleware in your framework with the exact origin and `credentials: true` (never `*`)." },
    { type: "p", text: "Across two unrelated domains (such as `app.vercel.app` and `api.fly.dev`), `SameSite=Lax` cookies are never sent regardless of CORS. Prefer proxying `/api/auth/*` through your frontend host; otherwise enable `advanced.cookies: { sameSite: \"none\", partitioned: true }` over HTTPS or use [bearer tokens](/docs/concepts/sessions#bearer-tokens) with `Access-Control-Expose-Headers: set-auth-token`." },
    { type: "h2", text: "HSTS, pooling and background work" },
    {
      type: "list",
      items: [
        "**HSTS and redirects:** Authward adds `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY` and a strict CSP on auth responses. Configure HSTS and HTTP-to-HTTPS redirects at your proxy.",
        "**Serverless database pooling:** connect PostgreSQL through a transaction pooler (PgBouncer, Supabase pooler or Neon pooled URL) and cap connections per process. On Workers, never share a global PostgreSQL pool across requests.",
        "**`advanced.waitUntil`:** lets emails, webhooks and SIEM forwarding finish after the HTTP response is sent. On long-running Node, Bun or Deno servers, pass `waitUntil: (promise) => { void promise }`.",
      ],
    },
  ],
};
