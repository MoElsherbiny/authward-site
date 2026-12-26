import type { DocPage } from "../types";
import { installTabs } from "../helpers";

export const fastify: DocPage = {
  slug: "integrations/fastify",
  title: "Fastify",
  description: "A Fastify 5 plugin that serves every auth route.",
  blocks: [
    { type: "p", text: "`authwardFastify` serves every auth route, and `getSession` reads the session in your own routes. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/fastify fastify"),
    { type: "code", lang: "ts", filename: "server.ts", code: `import { authwardFastify, getSession } from "@authward/fastify";\nimport Fastify from "fastify";\nimport { auth } from "./auth";\n\nconst app = Fastify();\nawait app.register(authwardFastify, { auth });\n\napp.get("/me", async (request, reply) => {\n  const session = await getSession(auth, request, reply);\n  return session?.user ?? reply.code(401).send();\n});\n\nawait app.listen({ port: 3000 });` },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [["`auth`", "required", "Your Authward instance"], ["`basePath`", "`basePath` of `auth`", "Where the auth routes live"], ["`maxBodySize`", "`advanced.maxBodySize`, 1 MB", "The largest body read, in bytes"]] },
    { type: "p", text: "The plugin reads bodies itself, so form posts such as Apple sign-in and SAML work without `@fastify/formbody`. The parsers of your own routes stay as they are. In the browser, use the [typed client](/docs/concepts/client)." },
  ],
};

export const nestjs: DocPage = {
  slug: "integrations/nestjs",
  title: "NestJS",
  description: "A module for the auth routes and a guard for signed-in routes.",
  blocks: [
    { type: "p", text: "`@authward/nestjs` works on the Express and Fastify platforms, with Nest 11 and 12. `auth` in these examples is the instance you export from your own file. [Installation](/docs/installation) shows how to make it, or let `npx @authward/cli init` write it and the route for you." },
    installTabs("@authward/core @authward/nestjs"),
    { type: "code", lang: "ts", filename: "app.module.ts", code: `import { AuthwardModule, CurrentUser, Public, SessionGuard } from "@authward/nestjs";\nimport { Controller, Get, Module } from "@nestjs/common";\nimport { APP_GUARD } from "@nestjs/core";\nimport { auth } from "./auth";\n\n@Controller()\nexport class MeController {\n  @Get("me")\n  me(@CurrentUser() user: typeof auth.$Infer.User) {\n    return user;\n  }\n\n  @Public() // open to everybody\n  @Get("health")\n  health() {\n    return "ok";\n  }\n}\n\n@Module({\n  imports: [AuthwardModule.forRoot({ auth })],\n  controllers: [MeController],\n  providers: [{ provide: APP_GUARD, useClass: SessionGuard }], // every route needs a session\n})\nexport class AppModule {}` },
    { type: "p", text: "The guard answers 401 when nobody is signed in. To guard single routes instead, leave out `APP_GUARD` and use `@UseGuards(SessionGuard)`." },
    { type: "table", head: ["Option of `forRoot`", "Default", "What it does"], rows: [["`auth`", "required", "Your Authward instance"], ["`basePath`", "`basePath` of `auth`", "Where the auth routes live, whatever `setGlobalPrefix` adds to your controllers"], ["`trustProxy`", "`false`", "Read `X-Forwarded-Proto` from a proxy you run"], ["`maxBodySize`", "`advanced.maxBodySize`, 1 MB", "The largest body read, in bytes"]] },
    { type: "h2", text: "Build the instance from other providers" },
    { type: "code", lang: "ts", code: `AuthwardModule.forRootAsync({\n  imports: [DatabaseModule],\n  inject: [Database],\n  useFactory: (db: Database) => ({ auth: makeAuth(db) }),\n});` },
    { type: "list", items: ["Inject the instance anywhere with the `AUTHWARD` token.", "The guard also works for GraphQL resolvers, from `req` in the GraphQL context, and for Socket.IO gateways, from the opening request.", "Nest doesn't read `.env` by itself. Start it with `npx nest start --watch --env-file .env`."] },
  ],
};
