import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const openApiPage: DocPage = {
  slug: "plugins/open-api",
  title: "OpenAPI document",
  description: "An OpenAPI 3.1 description of the routes you turned on, for clients in other languages.",
  blocks: [
    { type: "p", text: "The typed client covers TypeScript. For an app in another language, `openApi` serves a description of your routes that most languages can make a client from." },
    installTabs("@authward/plugins"),
    { type: "code", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { openApi } from "@authward/plugins/open-api";\n\nexport const auth = createAuth({\n  // ...\n  plugins: [openApi({ allow: (ctx) => isTeamMember(ctx) })],\n});` },
    { type: "p", text: "`GET /api/auth/openapi.json` describes every route you turned on, with its inputs in full and its answers only as JSON. Server-only calls are left out." },
    { type: "table", head: ["Option", "Default", "What it does"], rows: [["`allow`", "everyone", "Who may read the document. A refused caller gets a 404"], ["`version`", "`1.0.0`", "The version shown in the document"]] },
    { type: "p", text: "The same list for people to read is in [Endpoints](/docs/reference/endpoints)." },
  ],
};
