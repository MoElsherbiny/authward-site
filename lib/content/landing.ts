export type Backend = { name: string; kind: string };

export const backends: Backend[] = [
  { name: "Next.js", kind: "Framework" },
  { name: "Hono and Elysia", kind: "Framework" },
  { name: "Cloudflare Workers", kind: "Runtime" },
  { name: "Express, Fastify, Koa, NestJS, AdonisJS", kind: "Node.js" },
  { name: "PostgreSQL and Supabase", kind: "Database" },
  { name: "Cloudflare D1", kind: "Database" },
  { name: "Drizzle, Prisma, Kysely", kind: "ORM adapter" },
  { name: "MongoDB", kind: "Database" },
];

export const flowSteps = [
  { title: "Password check", body: "The email and password are checked against a slow, salted hash." },
  { title: "Risk score", body: "Device, location, travel speed and recent failures give a score from 0 to 100." },
  { title: "Code if needed", body: "A middle score sends a one-time code. A high score is blocked and logged." },
  { title: "Session", body: "A signed cookie points to a session row in your database. The device can be trusted." },
];

export const configLabels = [
  { title: "Declarative config", body: "One createAuth call holds every setting." },
  { title: "Your own database", body: "Adapters for Postgres, D1, Supabase and more." },
  { title: "Typed client", body: "Types follow your plugins, with no codegen." },
  { title: "Edge ready", body: "Only Web APIs, so it runs on any runtime." },
];

export const faqs = [
  { q: "What do I need to start?", a: "A TypeScript app, a database and one route handler. Run npx @authward/cli init — it asks for your framework and database and installs only what you need." },
  { q: "Do I need Supabase?", a: "No. Supabase is one adapter among several. You can use any PostgreSQL host, Cloudflare D1, Prisma or Drizzle." },
  { q: "Will it cost anything?", a: "No. Authward is a library you run yourself. There is no hosted service and no per-user price." },
  { q: "How is it different from Better Auth?", a: "Better Auth is more widely used and has a larger community. Authward is free and self-hosted, with risk checks, a tamper-evident audit log, SAML, SCIM and IT setup links as first-party plugins at no per-connection fee, and ready screens for six UI frameworks. It is newer and has not yet had an independent third-party security review." },
  { q: "Where does the location come from?", a: "From what your host already adds to each request, such as the location Cloudflare Workers provide. No paid lookup service is needed." },
  { q: "Does it support Arabic?", a: "Yes. The optional UI packages ship six languages (en, ar, de, es, fr and pt) with full right-to-left layout, and custom locales take one helper." },
];
