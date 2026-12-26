import type { DocPage } from "../types";
import { installTabs } from "../helpers";
import { routeCode } from "@/lib/content/code";
import type { Block } from "../types";

const clientNote: Block = { type: "p", text: "In the browser, use the [typed client](/docs/concepts/client). When the page is on another origin than this server, it also needs [CORS](/docs/concepts/client#a-server-on-another-origin)." };

export const nextjs: DocPage = {
  slug: "integrations/nextjs",
  title: "Next.js",
  description: "Route handler, server components, server actions and proxy checks in the App Router.",
  blocks: [
    { type: "p", text: "`@authward/next` connects Authward to the App Router: it serves the auth routes, reads the session on the server, and keeps cookies set in server actions. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/next @authward/client"),
    { type: "h2", text: "Route handler" },
    { type: "code", lang: "ts", filename: "app/api/auth/[...all]/route.ts", code: routeCode },
    { type: "h2", text: "Server components" },
    { type: "code", lang: "tsx", filename: "app/dashboard/page.tsx", code: `import { headers } from "next/headers";\nimport { redirect } from "next/navigation";\nimport { getSession } from "@authward/next";\nimport { auth } from "@/lib/auth";\n\nexport default async function Dashboard() {\n  const session = await getSession(auth, await headers());\n  if (!session) redirect("/sign-in");\n  return <h1>Welcome, {session.user.name}</h1>;\n}` },
    { type: "h2", text: "Server actions" },
    { type: "p", text: "`withCookies` copies the `Set-Cookie` headers of an `auth.api` call into the Next.js cookie store, so a sign-in from a server action keeps the user signed in." },
    { type: "code", lang: "ts", filename: "app/sign-in/actions.ts", code: `"use server";\n\nimport { AuthwardError } from "@authward/core";\nimport { withCookies } from "@authward/next";\nimport { cookies, headers } from "next/headers";\nimport { redirect } from "next/navigation";\nimport { auth } from "@/lib/auth";\n\nexport async function signIn(form: FormData) {\n  const body = { email: String(form.get("email")), password: String(form.get("password")) };\n  const incoming = await headers();\n  try {\n    await withCookies(await cookies(), (options) =>\n      auth.api.signInEmail({ body, headers: incoming, ...options }),\n    );\n  } catch (error) {\n    if (error instanceof AuthwardError) return { message: error.message };\n    throw error;\n  }\n  redirect("/dashboard");\n}` },
    { type: "callout", tone: "warn", text: "Spread the `options` that `withCookies` hands you. They turn on the rate limits, which `auth.api` calls otherwise skip, and anybody can post to a server action." },
    { type: "h2", text: "Proxy" },
    { type: "p", text: "A quick cookie check in `proxy.ts` sends signed-out visitors to the sign-in page. It only sees that a cookie exists, so check the full session again in the page itself." },
    { type: "code", lang: "ts", filename: "proxy.ts", code: `import { NextResponse, type NextRequest } from "next/server";\nimport { getSessionCookie } from "@authward/next";\n\nexport function proxy(request: NextRequest) {\n  if (!getSessionCookie(request)) {\n    return NextResponse.redirect(new URL("/sign-in", request.url));\n  }\n  return NextResponse.next();\n}\n\nexport const config = { matcher: ["/dashboard/:path*"] };` },
    { type: "p", text: "If you changed `advanced.cookiePrefix`, pass the same one: `getSessionCookie(request, { cookiePrefix: \"my-app\" })`." },
    { type: "h2", text: "Keep active users signed in" },
    { type: "p", text: "A session in use is extended once a day, and the browser has to get the new cookie. A Server Component can't set cookies, so it never extends the session. The client's `useSession` does that when a page loads. If your app never calls it, extend the session in the proxy instead:" },
    { type: "code", lang: "ts", filename: "proxy.ts", code: `import { extendSession } from "@authward/next";\nimport { type NextRequest, NextResponse } from "next/server";\nimport { auth } from "@/lib/auth";\n\nexport const proxy = (request: NextRequest) => extendSession(auth, request, NextResponse.next());` },
    { type: "p", text: "In a server action or a route handler, pass the cookie store too: `getSession(auth, await headers(), await cookies())`." },
    { type: "h2", text: "Next steps" },
    { type: "list", items: ["[Basic usage](/docs/basic-usage) has a whole sign-in page.", "[Hosted pages](/docs/ui/components#hosted-pages) serve every sign-in and settings screen from one route.", "[Client](/docs/concepts/client) explains `useSession` and server rendering."] },
  ],
};

export const hono: DocPage = {
  slug: "integrations/hono",
  title: "Hono",
  description: "Mount the handler, read the session in middleware and protect routes.",
  blocks: [
    { type: "p", text: "`@authward/hono` serves the auth routes, puts the session in the context and guards routes. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/hono hono"),
    { type: "code", lang: "ts", filename: "server.ts", code: `import { type AuthVariables, authHandler, requireSession, sessionMiddleware } from "@authward/hono";\nimport { Hono } from "hono";\nimport { auth } from "./auth";\n\nconst app = new Hono<{ Variables: AuthVariables }>();\n\napp.all("/api/auth/*", authHandler(auth));\napp.use("*", sessionMiddleware(auth)); // sets c.get("user") and c.get("session")\napp.get("/me", requireSession(), (c) => c.json(c.get("user")));` },
    { type: "p", text: "`requireSession` answers 401 when nobody is signed in. Hono runs on Node.js, Bun, Deno and [Cloudflare Workers](/docs/integrations/cloudflare-workers)." },
    clientNote,
  ],
};

export const node: DocPage = {
  slug: "integrations/node",
  title: "Node.js and Express",
  description: "Use the handler with Express, Connect or a plain Node.js server.",
  blocks: [
    { type: "p", text: "`@authward/node` turns Node.js requests into the Web requests Authward reads, for Express 4 and 5, Connect and `node:http`. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/node express"),
    { type: "code", lang: "ts", filename: "server.ts", code: `import { getSession, toNodeHandler } from "@authward/node";\nimport express from "express";\nimport { auth } from "./auth";\n\nconst app = express();\napp.all("/api/auth/*splat", toNodeHandler(auth)); // Express 4: "/api/auth/*"\napp.use(express.json());\n\napp.get("/me", async (req, res) => {\n  const session = await getSession(auth, req, res); // extends the session and sets its cookie\n  if (!session) return res.status(401).end();\n  res.json(session.user);\n});\n\napp.listen(3000);` },
    { type: "p", text: "The handler works before or after `express.json()` and keeps every `Set-Cookie` header. For a plain server, pass it to `http.createServer`. Node.js doesn't read `.env` by itself, so start the server with `node --env-file=.env server.ts`." },
    { type: "table", head: ["Option of `toNodeHandler`", "Default", "What it does"], rows: [["`trustProxy`", "`false`", "Read `X-Forwarded-Proto` from a proxy you run"], ["`maxBodySize`", "`advanced.maxBodySize`, 1 MB", "The largest body read, in bytes"]] },
    { type: "callout", tone: "warn", text: "Pass `{ trustProxy: true }` to `toNodeHandler` only behind a proxy you control. Otherwise a visitor could set `X-Forwarded-Proto` themselves." },
    clientNote,
  ],
};
