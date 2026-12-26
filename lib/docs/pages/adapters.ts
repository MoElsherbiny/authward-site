import type { DocPage } from "../types";
import { installTabs } from "../helpers";

export const adaptersOverview: DocPage = {
  slug: "adapters",
  title: "Adapters",
  description: "Keep your users in the database you already run.",
  blocks: [
    { type: "p", text: "An adapter connects Authward to a database. The core never imports a database driver, so you only ship the one you use. Every adapter passes the same shared test suite, so they all handle filters, sorting, paging, unique errors and transactions the same way." },
    {
      type: "table",
      head: ["Adapter", "Databases", "Create the tables with"],
      rows: [
        ["[Drizzle](/docs/adapters/drizzle-postgres)", "PostgreSQL, MySQL, SQLite, libSQL, D1", "`npx @authward/cli generate`, then Drizzle Kit"],
        ["[Prisma](/docs/adapters/prisma)", "PostgreSQL, MySQL, SQLite, SQL Server, CockroachDB", "`npx @authward/cli generate`, then `prisma migrate`"],
        ["[Kysely](/docs/adapters/kysely)", "PostgreSQL, MySQL, SQLite, SQL Server, D1", "`npx @authward/cli migrate`"],
        ["[Workers](/docs/adapters/cloudflare-d1)", "D1 with no ORM", "`npx @authward/cli generate`, then Wrangler"],
        ["[MongoDB](/docs/adapters/mongodb)", "MongoDB 6 or newer", "Nothing: indexes are made for you"],
        ["[Memory](/docs/adapters/memory)", "None. For tests and demos", "Nothing"],
      ],
    },
    { type: "p", text: "No preference yet? Take the ORM your app already uses. Without one, Kysely needs the fewest steps, because the CLI creates the tables itself." },
    {
      type: "cards",
      items: [
        { title: "Drizzle", href: "/docs/adapters/drizzle-postgres", text: "PostgreSQL, MySQL, SQLite and libSQL through Drizzle ORM." },
        { title: "Cloudflare D1", href: "/docs/adapters/cloudflare-d1", text: "SQLite at the edge with Workers, through Drizzle or Kysely." },
        { title: "Kysely", href: "/docs/adapters/kysely", text: "PostgreSQL, MySQL, SQLite and SQL Server, with built-in migrations." },
        { title: "Prisma", href: "/docs/adapters/prisma", text: "PostgreSQL, MySQL, SQLite, SQL Server and CockroachDB." },
        { title: "MongoDB", href: "/docs/adapters/mongodb", text: "The official driver, with indexes and transactions." },
        { title: "Supabase", href: "/docs/adapters/supabase", text: "Users in your Supabase Postgres, no Supabase Auth needed." },
        { title: "Memory", href: "/docs/adapters/memory", text: "For tests and quick prototypes." },
        { title: "Build your own", href: "/docs/adapters/custom", text: "createAdapter and the shared test suite." },
      ],
    },
    { type: "h2", text: "Safe queries" },
    { type: "p", text: "Every value is a bound parameter. No adapter builds SQL or a MongoDB filter from strings, and text search treats `%` and `_` as plain characters." },
    { type: "h2", text: "MySQL and SQL Server ignore letter case" },
    { type: "p", text: "Ids and tokens differ by case, so they must be compared exactly. The Kysely adapter creates its text columns with a binary collation. Drizzle Kit and Prisma can't, so create a MySQL database for them with one:" },
    { type: "code", lang: "sql", code: "CREATE DATABASE app CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;" },
    { type: "h2", text: "Names, fields and ids" },
    { type: "code", lang: "ts", code: `createAuth({\n  database,\n  models: { user: { modelName: "users", fields: { emailVerified: "email_verified" } } },\n  user: { additionalFields: { company: { type: "string", required: false } } },\n  advanced: { generateId: "uuid" }, // "random" (default), "uuid", "serial" or a function\n});` },
    { type: "p", text: "The CLI and every adapter read these options. Your code keeps using the field names, and the adapter maps them to your columns." },
  ],
};

export const drizzlePostgres: DocPage = {
  slug: "adapters/drizzle-postgres",
  title: "Drizzle",
  description: "Use Authward with Drizzle ORM on PostgreSQL, MySQL, SQLite or libSQL.",
  blocks: [
    { type: "p", text: "The adapter runs on your own Drizzle instance, next to your other tables. Install the driver of your database: `pg` below, or `mysql2`, `better-sqlite3` or `@libsql/client`." },
    installTabs("@authward/core @authward/drizzle drizzle-orm pg"),
    { type: "code", lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { drizzleAdapter } from "@authward/drizzle";\nimport { drizzle } from "drizzle-orm/node-postgres";\n\nconst db = drizzle(process.env.DATABASE_URL!);\n\nexport const auth = createAuth({\n  database: drizzleAdapter(db, { provider: "pg" }),\n  emailAndPassword: { enabled: true },\n});` },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [["`provider`", "required", "`pg`, `mysql` or `sqlite` (also libSQL and D1)"], ["`schema`", "built by the adapter", "Your Drizzle schema. The adapter checks it at start-up and names any table or column it lacks"], ["`transactions`", "`true`", "Set `false` for D1 and Neon HTTP, which have no interactive transactions"], ["`databaseSchema`", "the connection's", "The PostgreSQL schema that holds the tables, such as `auth`"]] },
    { type: "h2", text: "Schema" },
    { type: "p", text: "Generate the tables from your auth config, list the file under `schema` in `drizzle.config.ts`, then run your usual Drizzle migration. [Installation](/docs/installation#5-tell-drizzle-kit-about-the-tables) shows a whole config. Do it again after you add a plugin or a field." },
    { type: "code", lang: "bash", code: "npx @authward/cli generate --output db/auth-schema.ts\nnpx drizzle-kit generate\nnpx drizzle-kit migrate" },
  ],
};

export const cloudflareD1: DocPage = {
  slug: "adapters/cloudflare-d1",
  title: "Cloudflare D1",
  description: "Run Authward on Workers with D1 as the database.",
  blocks: [
    { type: "p", text: "D1 is bound per request, and it has no interactive transactions. `d1Adapter` from `@authward/workers` handles both with no ORM. If you already use Drizzle, its adapter works too with transactions turned off." },
    installTabs("@authward/core @authward/workers @authward/kysely kysely"),
    {
      type: "tabs",
      tabs: [
        { label: "No ORM", lang: "ts", code: `import { createAuth } from "@authward/core";\nimport { d1Adapter, workersAuth } from "@authward/workers";\n\nconst getAuth = workersAuth((env: Env) =>\n  createAuth({ secret: env.AUTH_SECRET, database: d1Adapter(env.DB) }),\n);` },
        { label: "Drizzle", lang: "ts", code: `import { drizzle } from "drizzle-orm/d1";\nimport { drizzleAdapter } from "@authward/drizzle";\n\nconst getAuth = workersAuth((env: Env) =>\n  createAuth({\n    secret: env.AUTH_SECRET,\n    database: drizzleAdapter(drizzle(env.DB), { provider: "sqlite", transactions: false }),\n  }),\n);` },
      ],
    },
    { type: "p", text: "Without transactions, each step runs on its own. Authward writes in an order that stays safe if one step fails. Every value is sent as a bound parameter." },
    { type: "h2", text: "Migrations" },
    { type: "p", text: "D1 is reached only from inside a Worker, so write the SQL with the CLI, then apply it with Wrangler." },
    { type: "code", lang: "bash", code: "npx @authward/cli generate --adapter sql --provider sqlite --output migrations/0001_auth.sql\nnpx wrangler d1 migrations apply my-db --local    # the database of wrangler dev\nnpx wrangler d1 migrations apply my-db --remote   # the live database" },
    { type: "p", text: "After you add a plugin or upgrade, run `generate` again with `--diff` and the next file name. It writes only what changed. The CLI reads your options from an exported `authOptions`, as the [Workers](/docs/integrations/cloudflare-workers#secrets-and-tables) page explains." },
    { type: "p", text: "See [Cloudflare Workers](/docs/integrations/cloudflare-workers) for the full Worker, with sessions and rate limits in Durable Objects." },
  ],
};

export const kysely: DocPage = {
  slug: "adapters/kysely",
  title: "Kysely",
  description: "Use Authward with Kysely on PostgreSQL, MySQL, SQLite or SQL Server.",
  blocks: [
    { type: "p", text: "Kysely is a typed query builder. It is the shortest way to start without an ORM, because the CLI creates the tables for you." },
    installTabs("@authward/core @authward/kysely kysely pg"),
    { type: "code", lang: "ts", filename: "lib/auth.ts", code: `import { createAuth } from "@authward/core";\nimport { kyselyAdapter } from "@authward/kysely";\nimport { Kysely, PostgresDialect } from "kysely";\nimport pg from "pg";\n\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });\nconst db = new Kysely({ dialect: new PostgresDialect({ pool }) });\n\nexport const auth = createAuth({\n  database: kyselyAdapter(db, { type: "postgres" }),\n  emailAndPassword: { enabled: true },\n});` },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [["`type`", "required", "`postgres`, `mysql`, `sqlite` or `mssql`"], ["`transactions`", "`true`", "Set `false` for databases without interactive transactions"], ["`schema`", "the connection's", "The PostgreSQL or SQL Server schema that holds the tables"]] },
    { type: "p", text: "On MySQL, create your pool with `timezone: \"Z\"`, because Authward writes dates as UTC." },
    { type: "h2", text: "Migrations" },
    { type: "p", text: "`migrate` shows the SQL, asks first, and only adds missing tables, columns, unique constraints and indexes. It never drops or changes existing ones." },
    { type: "code", lang: "bash", code: "npx @authward/cli migrate" },
    { type: "p", text: "The same plan is available in code, for your own deploy scripts:" },
    { type: "code", lang: "ts", code: `import { toTables } from "@authward/core";\nimport { getMigrations } from "@authward/kysely";\n\nconst plan = await getMigrations(db, { type: "postgres", tables: toTables(auth.schema) });\nconsole.log(plan.compile()); // the SQL\nawait plan.run();` },
  ],
};
