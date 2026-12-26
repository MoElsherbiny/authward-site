import type { Block } from "../types";

/** The step every plugin with tables needs, after it is added to `plugins`. */
export function updateDatabase(adds: string): Block {
  return {
    type: "p",
    text: `Then update your database with \`npx @authward/cli generate\` (Drizzle, Prisma or SQL) or \`npx @authward/cli migrate\` (Kysely). ${adds}`,
  };
}

/** The auth client with one client plugin turned on. */
export function clientWith(plugin: string, from = "@authward/plugins/client"): Block {
  return {
    type: "code",
    lang: "ts",
    filename: "auth-client.ts",
    code: `import { createAuthClient } from "@authward/client/react"; // or /vue, /svelte, /solid
import { ${plugin} } from "${from}";
import type { auth } from "./auth";

export const authClient = createAuthClient<typeof auth>({ plugins: [${plugin}()] });`,
  };
}
