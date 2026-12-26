import type { Block, DocPage } from "../types";
import { installTabs } from "../helpers";

const svelteHook = `// src/hooks.server.ts
import { building } from "$app/environment";
import { authHandle } from "@authward/sveltekit";
import { auth } from "$lib/server/auth";

export const handle = authHandle(auth, { building });`;

const svelteTypes = `// src/app.d.ts
import type { AuthLocals } from "@authward/sveltekit";
import type { auth } from "$lib/server/auth";

declare global {
  namespace App {
    interface Locals extends AuthLocals<typeof auth.options> {}
  }
}`;

const svelteLoad = `// src/routes/account/+page.server.ts
import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals }) => {
  if (!locals.user) redirect(303, "/sign-in");
  return { user: locals.user };
};`;

const svelteAction = `// src/routes/sign-in/+page.server.ts
import { forwardCookies } from "@authward/sveltekit";
import { fail, redirect } from "@sveltejs/kit";
import { auth } from "$lib/server/auth";
import type { Actions } from "./$types";

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const response = await auth.api.signInEmail({
      body: { email: String(form.get("email")), password: String(form.get("password")) },
      headers: request.headers,
      rateLimit: true, // anybody can post to a form action
      asResponse: true,
    });
    if (!response.ok) {
      const { message } = await response.json(); // safe to show
      return fail(response.status, { message });
    }
    forwardCookies(cookies, response);
    redirect(303, "/account");
  },
};`;

/** SvelteKit, Astro and Qwik refuse form posts from other sites before Authward sees them. */
const formsFromElsewhere = (setting: string): Block[] => [
  { type: "h2", text: "Forms from other sites and servers" },
  { type: "p", text: `The framework refuses form posts that don't come from your own pages. Apple sign-in, SAML and OAuth token requests do come from elsewhere, so if you use one of those, set ${setting}. Authward checks the origin of its own routes, but your own form actions lose that protection, so check the origin in them, or keep the session cookies \`SameSite=Lax\`, the default.` },
];

export const sveltekit: DocPage = {
  slug: "integrations/sveltekit",
  title: "SvelteKit",
  description: "A handle hook that serves the auth routes and puts the session in event.locals.",
  blocks: [
    { type: "p", text: "`@authward/sveltekit` serves the auth routes from a hook and puts the signed-in user in `event.locals`. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/sveltekit @authward/client"),
    { type: "h2", text: "Hook" },
    { type: "code", lang: "ts", code: svelteHook },
    { type: "p", text: "Requests under `basePath` go to Authward. Every other request gets `event.locals.user` and `event.locals.session`, which are `null` when signed out. Passing `building` keeps prerendering from reading a session. To run other hooks too, combine them with `sequence` from `@sveltejs/kit/hooks`." },
    { type: "code", lang: "ts", code: svelteTypes },
    { type: "p", text: "SvelteKit keeps `.env` out of `process.env`. In `$lib/server/auth`, read settings from `$env/dynamic/private` and pass them on: `secret: env.AUTH_SECRET`." },
    { type: "h2", text: "Loads and form actions" },
    { type: "code", lang: "ts", code: svelteLoad },
    { type: "code", lang: "ts", code: svelteAction },
    { type: "p", text: "`forwardCookies` writes the session cookie from an `auth.api` call into SvelteKit's cookie store, with its HttpOnly, Secure and SameSite attributes." },
    { type: "callout", tone: "warn", text: "Pass `rateLimit: true` when a visitor's form triggers an `auth.api` call. Such calls skip the rate limits otherwise, and anybody can post to a form action." },
    ...formsFromElsewhere("`csrf: { trustedOrigins: [\"*\"] }` in `svelte.config.js`. For Apple or SAML alone, list the provider's origin instead, such as `https://appleid.apple.com`"),
    { type: "h2", text: "In the browser" },
    { type: "p", text: "Use the client from `@authward/client/svelte`, as [Client](/docs/concepts/client) shows, or the [Svelte screens](/docs/ui/components)." },
  ],
};

const nuxtRoute = `// server/api/auth/[...all].ts
import { nuxtHandler } from "@authward/nuxt";
import { auth } from "~~/server/utils/auth";

export default defineEventHandler(nuxtHandler(auth));`;

const nuxtMiddleware = `// server/middleware/auth.ts
import { authContext } from "@authward/nuxt";
import { auth } from "~~/server/utils/auth";

export default defineEventHandler(authContext(auth));`;

const nuxtMe = `// server/api/me.get.ts
export default defineEventHandler((event) => {
  if (!event.context.user) throw createError({ statusCode: 401 });
  return event.context.user;
});`;

export const nuxt: DocPage = {
  slug: "integrations/nuxt",
  title: "Nuxt and Nitro",
  description: "A server route and server middleware for Nuxt 3, 4 and 5, on Node.js and Web runtimes.",
  blocks: [
    { type: "p", text: "`@authward/nuxt` works with Nuxt and with a plain Nitro server. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/nuxt @authward/client"),
    { type: "h2", text: "Server route" },
    { type: "code", lang: "ts", code: nuxtRoute },
    { type: "h2", text: "Session in event.context" },
    { type: "code", lang: "ts", code: nuxtMiddleware },
    { type: "code", lang: "ts", code: nuxtMe },
    { type: "p", text: "`authContext` sets `event.context.user` and `event.context.session` and lets the request carry on. It works with h3 1 and 2. On Node.js the request body is read only for the auth routes. Pass `trustProxy: true` to `nuxtHandler` only when you run behind your own proxy." },
    { type: "p", text: "`getSession(auth, event)` reads the session in any server route, and `forwardCookies(event, response)` copies the cookies of an `auth.api` call, made with `asResponse: true`, onto the response." },
    { type: "callout", tone: "warn", text: "Pass `rateLimit: true` when a visitor's form triggers an `auth.api` call. Such calls skip the rate limits otherwise, and anybody can post to a form action." },
    { type: "table", head: ["Option of `nuxtHandler`", "Default", "What it does"], rows: [["`trustProxy`", "`false`", "Read `X-Forwarded-Proto` from a proxy you run, on Node.js"], ["`maxBodySize`", "`advanced.maxBodySize`, 1 MB", "The largest body read on Node.js, in bytes"]] },
    { type: "h2", text: "In the browser" },
    { type: "p", text: "Use the client from `@authward/client/vue`, as [Client](/docs/concepts/client) shows, or the [Vue screens](/docs/ui/components)." },
  ],
};

const astroRoute = `// src/pages/api/auth/[...all].ts
import { astroHandler } from "@authward/astro";
import { auth } from "../../../lib/auth";

export const prerender = false;
export const ALL = astroHandler(auth);`;

const astroMiddleware = `// src/middleware.ts
import { authMiddleware } from "@authward/astro";
import { auth } from "./lib/auth";

export const onRequest = authMiddleware(auth);`;

const astroTypes = `// src/env.d.ts
import type { AuthLocals } from "@authward/astro";
import type { auth } from "./lib/auth";

declare global {
  namespace App {
    interface Locals extends AuthLocals<typeof auth.options> {}
  }
}`;

const astroPage = `---
// src/pages/account.astro
export const prerender = false;
const { user } = Astro.locals;
if (!user) return Astro.redirect("/sign-in");
---
<h1>Hello {user.name}</h1>`;

export const astro: DocPage = {
  slug: "integrations/astro",
  title: "Astro",
  description: "One API route for the auth endpoints and middleware that puts the session in Astro.locals.",
  blocks: [
    { type: "p", text: "`@authward/astro` serves the auth routes and gives every page rendered on demand the signed-in user. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/astro @authward/client"),
    { type: "h2", text: "API route and middleware" },
    { type: "code", lang: "ts", code: astroRoute },
    { type: "code", lang: "ts", code: astroMiddleware },
    { type: "p", text: "The middleware sets `Astro.locals.user` and `Astro.locals.session` on pages rendered on demand, and skips prerendered pages and the auth routes. Combine it with your own middleware using `sequence` from `astro:middleware`, or pass `{ loadSession: false }` to skip the read." },
    { type: "code", lang: "ts", code: astroTypes },
    { type: "p", text: "Astro keeps `.env` out of `process.env`. In your auth file, read settings with `getSecret` from `astro:env/server` and pass them on: `secret: getSecret(\"AUTH_SECRET\")`." },
    { type: "h2", text: "Pages" },
    { type: "code", lang: "txt", filename: "src/pages/account.astro", code: astroPage },
    { type: "p", text: "In an action or API route, `forwardCookies(context.cookies, response)` writes the cookies of an `auth.api` call made with `asResponse: true`." },
    { type: "callout", tone: "warn", text: "Pass `rateLimit: true` when a visitor's form triggers an `auth.api` call. Such calls skip the rate limits otherwise, and anybody can post to a form action." },
    ...formsFromElsewhere("`security: { checkOrigin: false }` in `astro.config.mjs`"),
    { type: "h2", text: "In the browser" },
    { type: "p", text: "Islands use the [client](/docs/concepts/client) entry for their UI library, such as `@authward/client/react`." },
  ],
};
