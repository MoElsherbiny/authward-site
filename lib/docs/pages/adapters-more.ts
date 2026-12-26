import type { DocPage } from "../types";
import { installTabs } from "../helpers";

export const prisma: DocPage = {
  slug: "adapters/prisma",
  title: "Prisma",
  description: "Use Authward with Prisma on PostgreSQL, MySQL, SQLite or SQL Server.",
  blocks: [
    { type: "p", text: "The adapter works with Prisma 6.2 and 7, through the client your app already generates. Prisma 7 needs a driver adapter: `@prisma/adapter-pg` below, `@prisma/adapter-mariadb` for MySQL, `@prisma/adapter-libsql` for SQLite or `@prisma/adapter-mssql`. Prisma 6 works without one." },
    installTabs("@authward/core @authward/prisma @prisma/client @prisma/adapter-pg"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { prismaAdapter } from "@authward/prisma";\nimport { PrismaPg } from "@prisma/adapter-pg";\nimport { PrismaClient } from "./generated/prisma/client";\n\nconst adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });\n\nexport const auth = createAuth({\n  database: prismaAdapter(new PrismaClient({ adapter })),\n  emailAndPassword: { enabled: true },\n});` },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [["`models`", "table names in camel case", "The client property for each table, when it differs"], ["`provider`", "read from the client", "The database behind the client"]] },
    { type: "h2", text: "Schema" },
    { type: "p", text: "The CLI writes the models to `auth.prisma`. Copy them into your schema, then migrate. With a multi-file schema, write them straight into it with `--output prisma/schema/auth.prisma`." },
    { type: "code", lang: "bash", code: "npx @authward/cli generate\nnpx prisma migrate dev --name auth\nnpx prisma generate" },
    { type: "p", text: "The CLI takes the database from your datasource; pass `--provider mysql` to name it yourself. On SQL Server, add `previewFeatures = [\"partialIndexes\"]` to your generator block." },
    { type: "p", text: "The adapter uses the client property named after each table in camel case. When yours differ, map them with `models`, for example `{ users: \"user\" }` when `model User` maps to the `users` table." },
  ],
};

export const mongodb: DocPage = {
  slug: "adapters/mongodb",
  title: "MongoDB",
  description: "Use Authward with MongoDB 6 or newer.",
  blocks: [
    { type: "p", text: "The adapter uses the official driver, versions 6 and 7. There is no schema step: it creates its indexes on start-up." },
    installTabs("@authward/core @authward/mongodb mongodb"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { mongodbAdapter } from "@authward/mongodb";\nimport { MongoClient } from "mongodb";\n\nconst client = new MongoClient(process.env.MONGODB_URL!);\n\nexport const auth = createAuth({\n  database: mongodbAdapter(client.db(), { client }),\n  emailAndPassword: { enabled: true },\n});` },
    {
      type: "list",
      items: [
        "Pass `client` to use transactions. They need a replica set or MongoDB Atlas.",
        "Unique and lookup indexes are created on start-up. Set `createIndexes: false` to manage them yourself.",
        "Every filter value sits under an operator such as `$eq`, so input can never become a query operator.",
        "MongoDB makes string ids, so `advanced.generateId: \"serial\"` is not supported.",
      ],
    },
  ],
};

export const supabase: DocPage = {
  slug: "adapters/supabase",
  title: "Supabase",
  description: "Store users in Supabase Postgres without Supabase Auth.",
  blocks: [
    { type: "p", text: "Supabase is PostgreSQL, so use the Kysely or Drizzle adapter with your connection string. You don't need Supabase Auth." },
    installTabs("@authward/core @authward/kysely kysely pg"),
    {
      type: "steps",
      items: [
        { title: "Copy the connection string", text: "In Supabase, open Connect. Use the transaction pooler (port 6543) on serverless hosts, and the direct or session string on a long-running server." },
        { title: "Set the environment", code: { lang: "bash", code: "npx @authward/cli secret # prints AUTH_SECRET=...\n# then set DATABASE_URL and AUTH_SECRET in your environment" } },
        { title: "Create the adapter", code: { lang: "ts", code: `import { createAuth } from "@authward/core";\nimport { kyselyAdapter } from "@authward/kysely";\nimport { Kysely, PostgresDialect } from "kysely";\nimport pg from "pg";\n\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });\n\nexport const auth = createAuth({\n  database: kyselyAdapter(new Kysely({ dialect: new PostgresDialect({ pool }) }), { type: "postgres" }),\n});` } },
        { title: "Create the tables", code: { lang: "bash", code: "npx @authward/cli migrate" } },
      ],
    },
    { type: "h2", text: "Row level security" },
    { type: "p", text: "The tables live in the `public` schema. Turn on row level security for them and add no policies, so the Supabase Data API can't read them. Authward connects as the database owner, which is not limited by those rules." },
    { type: "code", lang: "sql", code: 'alter table "user" enable row level security;\nalter table "session" enable row level security;\nalter table "account" enable row level security;\nalter table "verification" enable row level security;\n-- and every table a plugin added' },
    { type: "p", text: "Coming from Supabase Auth? See [From Supabase Auth](/docs/guides/migrate/supabase)." },
    { type: "callout", tone: "note", text: "With the transaction pooler and `postgres.js` through Drizzle, set `prepare: false`, because the pooler does not keep prepared statements." },
  ],
};

export const memory: DocPage = {
  slug: "adapters/memory",
  title: "Memory",
  description: "An in-memory store for tests and prototypes.",
  blocks: [
    { type: "p", text: "Everything lives in a variable, so there is nothing to set up. Use it to try Authward out and in your tests." },
    installTabs("@authward/core @authward/memory"),
    { type: "code", lang: "ts", code: `import { createAuth } from "@authward/core";\nimport { memoryAdapter } from "@authward/memory";\n\nexport const auth = createAuth({ database: memoryAdapter() });` },
    { type: "p", text: "`memoryStorage()` is an in-memory secondary storage with key expiry, for testing sessions kept outside the database." },
    { type: "code", lang: "ts", code: `import { memoryAdapter, memoryStorage } from "@authward/memory";\n\ncreateAuth({ database: memoryAdapter(), secondaryStorage: memoryStorage() });` },
    { type: "callout", tone: "warn", text: "Data is lost when the process restarts. Do not use it in production." },
  ],
};

export const custom: DocPage = {
  slug: "adapters/custom",
  title: "Build your own",
  description: "Write an adapter with createAdapter and test it with the shared suite.",
  blocks: [
    { type: "p", text: "`createAdapter` does the shared work: it converts dates, booleans and JSON, maps field names to columns, makes ids, turns unique-constraint errors into `AuthwardError` and runs transactions. Your driver only runs simple queries, with table and column names exactly as they are in the database. In this example `MyDb` stands for your database client." },
    { type: "code", lang: "ts", code: `import { type AdapterDriver, createAdapter } from "@authward/core";\n\nexport const myAdapter = (db: MyDb) =>\n  createAdapter({\n    id: "my-db",\n    capabilities: { dates: true, booleans: true, json: false },\n    isUniqueViolation: (error) => isMyDbUniqueError(error),\n    driver: (): AdapterDriver => ({\n      create: ({ table, data }) => db.insert(table.name, data),\n      findOne: ({ table, where }) => db.first(table.name, toFilter(where)),\n      findMany: ({ table, where, limit, offset, sortBy }) => db.list(/* ... */),\n      update: ({ table, where, update }) => db.updateFirst(/* ... */),\n      updateMany: ({ table, where, update }) => db.updateAll(/* ... */),\n      delete: ({ table, where }) => db.deleteFirst(/* ... */),\n      deleteMany: ({ table, where }) => db.deleteAll(/* ... */),\n      count: ({ table, where }) => db.count(/* ... */),\n      // Optional: increment, and transaction when the database has them\n    }),\n  });` },
    { type: "h2", text: "Rules" },
    {
      type: "list",
      items: [
        "Bind every value as a parameter. Never build a query from strings.",
        "Support `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `not_in`, `contains`, `starts_with` and `ends_with`, joined with AND or OR from left to right.",
        "`ne` and `not_in` also match empty values.",
        "Text search treats `%` and `_` as plain characters.",
        "Compare text exactly, with letter case and accents.",
        "Order rows that tie by `id`, and by `id` when only `limit` or `offset` is given.",
      ],
    },
    { type: "h2", text: "Test it" },
    { type: "code", lang: "ts", code: `import { runAdapterSuite } from "@authward/test-utils";\n\nrunAdapterSuite({\n  name: "my-db",\n  make: async (setup) => {\n    await createTables(setup.tables);\n    return myAdapter(db);\n  },\n  close: () => db.close(),\n});` },
    { type: "p", text: "Run it again with `ids: \"serial\"` if your database can make ids." },
  ],
};
