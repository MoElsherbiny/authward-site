import type { DocPage } from "../types";
import { installTabs } from "../helpers";

const guardNote = "The guard answers 401 with `{ code: \"UNAUTHORIZED\" }` when nobody is signed in, and says nothing more.";

const clientNote = "In the browser, use the [typed client](/docs/concepts/client).";

export const koa: DocPage = {
  slug: "integrations/koa",
  title: "Koa",
  description: "Serve the auth routes, read the session into ctx.state and guard routes.",
  blocks: [
    { type: "p", text: "`@authward/koa` works with Koa 2 and 3, with or without a body parser. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/koa koa @koa/router"),
    { type: "code", lang: "ts", filename: "server.ts", code: `import { type AuthState, authMiddleware, requireSession, sessionMiddleware } from "@authward/koa";\nimport Koa from "koa";\nimport { auth } from "./auth";\n\nconst app = new Koa<AuthState>();\napp.use(authMiddleware(auth)); // serves /api/auth/*, passes other paths on\napp.use(sessionMiddleware(auth)); // ctx.state.user, ctx.state.session\n\n// router is your own, such as one from @koa/router\nrouter.get("/me", requireSession(), (ctx) => {\n  ctx.body = ctx.state.user;\n});` },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`basePath`", "`basePath` of `auth`", "Where the auth routes live."],
        ["`trustProxy`", "Koa's `app.proxy`", "Read `X-Forwarded-Proto` from a proxy you run."],
        ["`maxBodySize`", "`advanced.maxBodySize`, 1 MB", "The largest body read, in bytes."],
      ],
    },
    { type: "p", text: `${guardNote} ${clientNote}` },
  ],
};

export const elysia: DocPage = {
  slug: "integrations/elysia",
  title: "Elysia",
  description: "Serve the auth routes on Bun or Node.js, add the session to the context and guard routes.",
  blocks: [
    { type: "p", text: "Needs Elysia 1.4.24 or newer. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/elysia elysia"),
    { type: "code", lang: "ts", filename: "server.ts", code: `import type { Session, User } from "@authward/core";\nimport { authHandler, requireSession, sessionResolver } from "@authward/elysia";\nimport { Elysia } from "elysia";\nimport { auth } from "./auth";\n\nconst app = new Elysia()\n  .all("/api/auth/*", authHandler(auth), { parse: "none" })\n  .resolve(sessionResolver<User, Session>(auth)) // adds user and session\n  .get("/me", ({ user }) => user, { beforeHandle: requireSession() });` },
    { type: "callout", tone: "note", text: "Keep `{ parse: \"none\" }` on the auth route. Elysia then leaves the body for Authward to read and check." },
    { type: "p", text: `${guardNote} ${clientNote}` },
  ],
};

export const adonisjs: DocPage = {
  slug: "integrations/adonisjs",
  title: "AdonisJS",
  description: "A route handler, a session middleware that sets ctx.authward, and a route guard.",
  blocks: [
    { type: "p", text: "Works with AdonisJS 6.2 and 7. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/adonisjs"),
    { type: "code", lang: "ts", filename: "start/routes.ts", code: `import { authHandler, requireSession, sessionMiddleware } from "@authward/adonisjs";\nimport router from "@adonisjs/core/services/router";\nimport { auth } from "#start/auth";\n\nrouter.any("/api/auth/*", authHandler(auth));\n\nrouter\n  .get("/me", ({ authward }) => authward?.user)\n  .use([sessionMiddleware(auth), requireSession()]);` },
    { type: "p", text: `The request URL and protocol come from Adonis, so its \`trustProxy\` setting applies. It works with or without the body parser. ${guardNote} ${clientNote}` },
  ],
};
