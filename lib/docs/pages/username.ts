import { installTabs } from "../helpers";
import type { DocPage } from "../types";
import { updateDatabase } from "./shared";

export const usernamePage: DocPage = {
  slug: "plugins/username",
  title: "Username",
  description: "Sign up and sign in with a username and password, next to email.",
  blocks: [
    { type: "p", text: "The `username` plugin lets people sign in with a name they pick. Names are compared without letter case, reserved names are refused, and sign-in never says whether a name exists." },
    installTabs("@authward/plugins"),
    {
      type: "tabs",
      tabs: [
        { label: "Server", lang: "ts", filename: "auth.ts", code: `import { createAuth } from "@authward/core";\nimport { username } from "@authward/plugins/username";\n\nexport const auth = createAuth({\n  // ...\n  emailAndPassword: { enabled: true },\n  plugins: [username({ minLength: 4, reserved: ["acme"] })],\n});` },
        { label: "Browser", lang: "ts", filename: "auth-client.ts", code: `import { createAuthClient } from "@authward/client/react";\nimport { usernameClient } from "@authward/plugins/client";\nimport type { auth } from "./auth";\n\nexport const authClient = createAuthClient<typeof auth>({ plugins: [usernameClient()] });` },
      ],
    },
    updateDatabase("It adds `username`, the form used to sign in, and `displayUsername`, as the user typed it, to the user."),
    { type: "h2", text: "Sign up and sign in" },
    { type: "code", lang: "ts", code: `const { data } = await authClient.username.available({ username: "Ada" });\n// { available: true }\n\nawait authClient.signUp.username({ username: "Ada", email, password });\nawait authClient.signIn.username({ username: "ada", password });` },
    { type: "h2", text: "Options" },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`minLength`, `maxLength`", "`3`, `30`", "Length in characters. At most 64"],
        ["`pattern`", "`a` to `z`, digits, single `.`, `_`, `-`", "What a name may look like"],
        ["`normalize`", "Unicode NFKC, lower case", "How two spellings become the same name"],
        ["`reserved`", "none", "More names nobody can take, besides about 80 built-in ones such as `admin`"],
        ["`builtInReserved`", "`true`", "`false` drops the built-in list"],
        ["`validate`", "none", "Your own check, such as a list of rude words"],
        ["`availability`", "`true`", "Lets anyone ask whether a name is free"],
        ["`emailOptional`", "`false`", "Sign-up without an email. Those users can't reset a forgotten password by email"],
        ["`disableSignUp`", "`false`", "Refuses new users through this route"],
        ["`releaseAfterDays`", "`30`", "Days an old name stays unavailable to others after a change"],
      ],
    },
    { type: "callout", tone: "note", text: "Sign-in answers an unknown name and a wrong password the same. Whether a name is taken is public through sign-up, because the form has to say so." },
    { type: "h2", text: "Routes" },
    {
      type: "table",
      head: ["Route", "What it does"],
      rows: [
        ["`POST /sign-up/username`", "Makes an account with a username, email and password"],
        ["`POST /sign-in/username`", "Signs in"],
        ["`POST /username/available`", "Says whether a name is free"],
        ["`POST /username/change`", "Changes it, after a recent sign-in or with the password"],
      ],
    },
  ],
};
