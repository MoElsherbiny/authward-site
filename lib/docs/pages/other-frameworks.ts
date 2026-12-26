import type { DocPage } from "../types";

export const otherFrameworksPage: DocPage = {
  slug: "integrations/other-frameworks",
  title: "Other frameworks",
  description: "Connect any Web Fetch framework or custom runtime to Authward using auth.handler and readSession.",
  blocks: [
    { type: "p", text: "Authward ships dedicated packages for Next.js, SvelteKit, Astro, Nuxt, React Router, TanStack Start, SolidStart, Qwik, Angular, Node/Express, Fastify, NestJS, Hono, Koa, Elysia, AdonisJS and Cloudflare Workers. Any other framework or runtime that speaks Web standard `Request` and `Response` works directly through `auth.handler` with no extra integration package." },
    { type: "h2", text: "Serve auth.handler and read sessions" },
    { type: "p", text: "Mount `auth.handler` on your auth base path (default `/api/auth/*`) for every HTTP method — SCIM uses `PUT`, `PATCH` and `DELETE`. Use `readSession` and `addSessionCookies` from `@authward/core` in your app routes so sliding session renewals reach the browser." },
    {
      type: "code",
      lang: "ts",
      filename: "server.ts",
      code: `import { addSessionCookies, readSession } from "@authward/core";
import { auth } from "./auth";

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/auth/")) {
      return auth.handler(request);
    }
    const { data, cookies } = await readSession(auth, request.headers);
    const response = data
      ? new Response(\`Hello \${data.user.name}\`)
      : Response.redirect(new URL("/sign-in", url), 302);
    return addSessionCookies(response, cookies);
  },
};`,
    },
    { type: "p", text: "`addSessionCookies` appends refreshed session cookies without clobbering any cookies your route already set. Visit `/api/auth/ok` to confirm it returns `{\"ok\":true}`." },
    { type: "h2", text: "Forward cookies from server actions" },
    { type: "p", text: "When calling `auth.api` from a custom server action or loader, pass `asResponse: true` and forward every `Set-Cookie` header via `headers.getSetCookie()` (a single response can set multiple cookies, so avoid `headers.get(\"set-cookie\")`):" },
    {
      type: "code",
      lang: "ts",
      code: `const response = await auth.api.signInEmail({
  body: { email, password },
  headers: request.headers,
  rateLimit: true, // required when a visitor's form can invoke this action
  asResponse: true,
});
const outHeaders = new Headers();
for (const cookie of response.headers.getSetCookie()) {
  outHeaders.append("set-cookie", cookie);
}`,
    },
    { type: "h2", text: "Browser client without a UI framework" },
    { type: "p", text: "The plain `@authward/client` entry point has zero framework dependencies. Subscribe to `authClient.$session.subscribe(listener)` to connect Authward's session store to any reactive library or plain DOM code. See [Client](/docs/concepts/client)." },
    { type: "h2", text: "Test a custom integration" },
    { type: "p", text: "Every first-party framework package runs `runIntegrationSuite` from `@authward/test-utils` with `suitePlugin()` enabled. Run the same suite against your custom integration to verify sign-up, sign-in, cookie flags (`HttpOnly`, `SameSite=Lax`, multiple `Set-Cookie` headers), OAuth query strings, `X-Forwarded-Proto`, body types, session refresh, CSRF rejection, protected routes and sign-out." },
    {
      type: "code",
      lang: "ts",
      filename: "integration.test.ts",
      code: `import { runIntegrationSuite, suitePlugin } from "@authward/test-utils";

runIntegrationSuite({
  name: "my-framework",
  createApp: async (auth) => {
    // Mount auth.handler and a protected route, returning { url, close }
    return startMyFrameworkApp(auth);
  },
  extraPlugins: [suitePlugin()],
});`,
    },
  ],
};
