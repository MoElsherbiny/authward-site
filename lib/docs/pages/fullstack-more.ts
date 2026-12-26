import type { Block, DocPage } from "../types";
import { installTabs } from "../helpers";

const rrRoute = `// app/routes/api.auth.$.ts
import { authRoute } from "@authward/react-router";
import { auth } from "~/lib/auth.server";

export const { loader, action } = authRoute(auth);`;

const rrLoader = `// app/routes/account.tsx
import { cookieHeaders, requireSession } from "@authward/react-router";
import { redirect } from "react-router";
import type { Route } from "./+types/account";
import { auth } from "~/lib/auth.server";

export async function loader({ request }: Route.LoaderArgs) {
  const { user } = await requireSession(auth, request, { returnToParam: "next" });
  return { user };
}

export async function action({ request }: Route.ActionArgs) {
  const response = await auth.api.signOut({ headers: request.headers, asResponse: true });
  return redirect("/", { headers: cookieHeaders(response) });
}`;

const rrMiddleware = `// app/root.tsx
import { type ServerSession, sessionMiddleware } from "@authward/react-router";
import { createContext } from "react-router";
import { auth } from "~/lib/auth.server";

export const sessionContext = createContext<ServerSession<typeof auth.options>>(null);
export const middleware = [sessionMiddleware(auth, sessionContext)];
// In a loader: const session = context.get(sessionContext)`;

const RATE: Block = { type: "callout", tone: "warn", text: "Pass `rateLimit: true` when a visitor's form triggers an `auth.api` call such as sign-in. Such calls skip the rate limits otherwise, and anybody can post to them." };

export const reactRouter: DocPage = {
  slug: "integrations/react-router",
  title: "React Router and Remix",
  description: "A resource route, a session guard for loaders, and cookies for actions, for React Router 7.9 to 8.",
  blocks: [
    { type: "p", text: "`@authward/react-router` works with React Router in framework mode. Remix apps use it after moving to React Router 7. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/react-router @authward/client"),
    { type: "h2", text: "Resource route" },
    { type: "code", lang: "ts", code: rrRoute },
    { type: "h2", text: "Loaders and actions" },
    { type: "code", lang: "tsx", code: rrLoader },
    { type: "p", text: "`requireSession` returns the session or throws a redirect to `/sign-in`. Change the target with `redirectTo`, which must be a path on your site. `returnToParam` adds the page the visitor asked for, so the sign-in page can pass it on as `callbackURL`. `getSession(auth, request)` reads the session without redirecting." },
    RATE,
    { type: "h2", text: "Keep active users signed in" },
    { type: "p", text: "A session in use is extended once a day, and the browser has to get the new cookie. Loaders can't set cookies on their own, so add the middleware to the root route. It also puts the session in a context." },
    { type: "code", lang: "ts", code: rrMiddleware },
    { type: "p", text: "React Router 7 runs middleware only with `future: { v8_middleware: true }` in `react-router.config.ts`. Version 8 always does." },
    { type: "p", text: "In components, use the [client](/docs/concepts/client) from `@authward/client/react`, or the [React screens](/docs/ui/components)." },
  ],
};

const tsRoute = `// src/routes/api/auth/$.ts
import { createFileRoute } from "@tanstack/react-router";
import { authHandlers } from "@authward/tanstack-start";
import { auth } from "../../../lib/auth";

export const Route = createFileRoute("/api/auth/$")({
  server: { handlers: authHandlers(auth) },
});`;

const tsMiddleware = `// src/lib/auth-middleware.ts
import { createMiddleware } from "@tanstack/react-start";
import { authContext } from "@authward/tanstack-start";
import { auth } from "./auth";

export const authMiddleware = createMiddleware().server(authContext(auth));`;

const tsServerFn = `// src/lib/me.ts
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { getSession } from "@authward/tanstack-start";
import { auth } from "./auth";

export const getMe = createServerFn().handler(async () => {
  const data = await getSession(auth, getRequest());
  return data?.user ?? null;
});`;

export const tanstackStart: DocPage = {
  slug: "integrations/tanstack-start",
  title: "TanStack Start",
  description: "A server route for the auth endpoints and middleware that puts the session in the context.",
  blocks: [
    { type: "p", text: "`@authward/tanstack-start` serves the auth routes and gives server functions the signed-in user. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/tanstack-start @authward/client"),
    { type: "h2", text: "Server route" },
    { type: "p", text: "Needs `@tanstack/react-start` 1.133.31 or newer." },
    { type: "code", lang: "ts", code: tsRoute },
    { type: "h2", text: "Middleware and server functions" },
    { type: "code", lang: "ts", code: tsMiddleware },
    { type: "p", text: "Add it to `requestMiddleware` in `createStart` so it runs for every request. It extends a session in use, sends its new cookie, and puts `user` and `session` in the context, `null` when signed out. TypeScript doesn't know those two, so give them the type `AuthContextValues<typeof auth.options>`. In a server function, `getSession` reads the session with its types:" },
    { type: "code", lang: "ts", code: tsServerFn },
    { type: "p", text: "After an `auth.api` call made with `asResponse: true`, send its cookies in one call: `setResponseHeader(\"set-cookie\", cookieHeaders(response).getSetCookie())`." },
    RATE,
    { type: "p", text: "In components, use the [client](/docs/concepts/client) from `@authward/client/react`, or the [React screens](/docs/ui/components)." },
  ],
};

const solidCode = `// src/routes/api/auth/[...auth].ts
import { authHandlers } from "@authward/solid-start";
import { auth } from "~/lib/auth";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } = authHandlers(auth);`;

const solidMiddleware = `// src/middleware.ts
import { authMiddleware } from "@authward/solid-start";
import { createMiddleware } from "@solidjs/start/middleware";
import { auth } from "~/lib/auth";

export default createMiddleware(authMiddleware(auth));`;

const solidServer = `import { getRequestEvent } from "solid-js/web";
import { forwardCookies } from "@authward/solid-start";
import { auth } from "~/lib/auth";

export async function signOut() {
  "use server";
  const event = getRequestEvent();
  if (!event) return;
  const response = await auth.api.signOut({ headers: event.request.headers, asResponse: true });
  forwardCookies(event, response);
}`;

export const solidStart: DocPage = {
  slug: "integrations/solid-start",
  title: "SolidStart",
  description: "An API route for the auth endpoints and middleware that puts the session in event.locals.",
  blocks: [
    { type: "p", text: "`@authward/solid-start` needs SolidStart 2. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/solid-start @authward/client"),
    { type: "h2", text: "API route and middleware" },
    { type: "code", lang: "ts", code: solidCode },
    { type: "code", lang: "ts", code: solidMiddleware },
    { type: "p", text: "Name the middleware file in `vite.config.ts`, with `solidStart({ middleware: \"src/middleware.ts\" })`. The middleware sets `event.locals.user` and `event.locals.session`. Add `AuthLocals<typeof auth.options>` to `RequestEventLocals` for types." },
    { type: "h2", text: "Server functions" },
    { type: "code", lang: "ts", code: solidServer },
    RATE,
    { type: "p", text: "In components, use the [client](/docs/concepts/client) from `@authward/client/solid`." },
  ],
};

const qwikCode = `// src/routes/api/auth/[...auth]/index.ts
import { authEndpoint } from "@authward/qwik";
import { auth } from "~/lib/auth";

export const onRequest = authEndpoint(auth);`;

const qwikPlugin = `// src/routes/plugin@auth.ts
import { authPlugin } from "@authward/qwik";
import { auth } from "~/lib/auth";

export const onRequest = authPlugin(auth);`;

const qwikLoader = `// src/routes/account/index.tsx
import { routeLoader$ } from "@builder.io/qwik-city";
import { sessionFrom } from "@authward/qwik";
import type { auth } from "~/lib/auth";

export const useUser = routeLoader$((event) => {
  const data = sessionFrom<typeof auth.options>(event);
  if (!data) throw event.redirect(302, "/sign-in");
  return data.user;
});`;

export const qwik: DocPage = {
  slug: "integrations/qwik",
  title: "Qwik City",
  description: "An endpoint for the auth routes and a plugin that shares the session with loaders and actions.",
  blocks: [
    { type: "p", text: "`@authward/qwik` works with Qwik City 1.13 or newer. Each example imports `auth` from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/qwik @authward/client"),
    { type: "h2", text: "Endpoint and plugin" },
    { type: "code", lang: "ts", code: qwikCode },
    { type: "code", lang: "ts", code: qwikPlugin },
    { type: "h2", text: "Loaders and actions" },
    { type: "code", lang: "tsx", code: qwikLoader },
    { type: "p", text: "The plugin reads the session once per request and skips the auth routes. In a `routeAction$`, `forwardCookies(event.cookie, response)` writes the cookies of an `auth.api` call made with `asResponse: true`." },
    RATE,
    { type: "h2", text: "Forms from other sites and servers" },
    { type: "p", text: "Qwik City refuses form posts that don't come from your own pages. Apple sign-in, SAML and OAuth token requests do come from elsewhere, so if you use one of those, set `checkOrigin: false` in the options of `createQwikCity`. Authward checks the origin of its own routes, but your own form actions lose that protection, so check the origin in them." },
    { type: "p", text: "In the browser, use the plain [client](/docs/concepts/client) from `@authward/client`." },
  ],
};
