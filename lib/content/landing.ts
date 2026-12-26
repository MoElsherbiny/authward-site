/** What each step of a sign-in does. `readout` is what the server holds at that point. */
export const flowSteps = [
  { title: "Password check", body: "The email and password are checked against a slow, salted hash.", readout: "Match", note: "The password is right. Next question: who typed it?" },
  { title: "Risk score", body: "Device, location, travel speed and recent failures give a score from 0 to 100.", readout: "40/100", note: "A new device adds 40 points. A code is asked for from 30." },
  { title: "Code if needed", body: "A middle score sends a one-time code. A high score is blocked and logged.", readout: "482 917", note: "Six digits, sent to the account's email." },
  { title: "Session", body: "A signed cookie points to a session row in your database. The device can be trusted.", readout: "30 days", note: "How long this device can skip the code." },
];

export const configLabels = [
  { title: "Declarative config", body: "One createAuth call holds every setting." },
  { title: "Your own database", body: "Adapters for Postgres, D1, Supabase and more." },
  { title: "Typed client", body: "Types follow your plugins, with no codegen." },
  { title: "Edge ready", body: "Only Web APIs, so it runs on any runtime." },
];

/** What Authward plugs into, by kind. */
export const backends = [
  { kind: "Framework", names: [["Next.js", "/docs/integrations/nextjs"], ["Hono", "/docs/integrations/hono"], ["Elysia", "/docs/integrations/elysia"]] },
  { kind: "Runtime", names: [["Cloudflare Workers", "/docs/integrations/cloudflare-workers"]] },
  { kind: "Node.js", names: [["Express", "/docs/integrations/node"], ["Fastify", "/docs/integrations/fastify"], ["Koa", "/docs/integrations/koa"], ["NestJS", "/docs/integrations/nestjs"], ["AdonisJS", "/docs/integrations/adonisjs"]] },
  { kind: "ORM", names: [["Drizzle", "/docs/adapters/drizzle-postgres"], ["Prisma", "/docs/adapters/prisma"], ["Kysely", "/docs/adapters/kysely"]] },
  { kind: "Database", names: [["Supabase", "/docs/adapters/supabase"], ["Cloudflare D1", "/docs/adapters/cloudflare-d1"], ["MongoDB", "/docs/adapters/mongodb"]] },
] as const;

export const faqs = [
  { q: "What do I need to start?", a: "A TypeScript app, a database and one route handler. Run npx @authward/cli init — it asks for your framework and database and installs only what you need." },
  { q: "Do I need Supabase?", a: "No. Supabase is one adapter among several. You can use any PostgreSQL host, Cloudflare D1, Prisma or Drizzle." },
  { q: "Will it cost anything?", a: "No. Authward is a library you run yourself. There is no hosted service and no per-user price." },
  { q: "How is it different from Better Auth?", a: "Better Auth is more widely used and has a larger community. Authward is free and self-hosted, with risk checks, a tamper-evident audit log, SAML, SCIM and IT setup links as first-party plugins at no per-connection fee, and ready screens for six UI frameworks. It is newer and has not yet had an independent third-party security review." },
  { q: "Where does the location come from?", a: "From what your host already adds to each request, such as the location Cloudflare Workers provide. No paid lookup service is needed." },
  { q: "Does it support Arabic?", a: "Yes. The optional UI packages ship six languages (en, ar, de, es, fr and pt) with full right-to-left layout, and custom locales take one helper." },
];
