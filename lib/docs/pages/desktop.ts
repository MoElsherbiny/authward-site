import type { DocPage } from "../types";
import { installTabs } from "../helpers";

const server = `import { createAuth } from "@authward/core";
import { expo } from "@authward/expo/server";

export const auth = createAuth({
  // ...
  session: { bearer: true },
  plugins: [expo({ schemes: ["myapp"], loopback: true })],
});`;

const electron = `import { app, safeStorage, shell } from "electron";
import { join } from "node:path";
import { createDesktopClient } from "@authward/desktop";
import { loopbackReceiver, safeStorageTokens } from "@authward/desktop/electron";
import type { auth } from "../server/auth"; // type-only

export const authClient = createDesktopClient<typeof auth>({
  baseURL: "https://api.example.com",
  tokens: safeStorageTokens(safeStorage, { file: join(app.getPath("userData"), "session") }),
  receiver: loopbackReceiver(),
  openExternal: (url) => shell.openExternal(url),
});

const { error } = await authClient.desktop.signInSocial("github");`;

const tauri = `import { createDesktopClient } from "@authward/desktop";
import { deepLinkReceiver, oauthPluginReceiver, strongholdTokens } from "@authward/desktop/tauri";
import { onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { openUrl } from "@tauri-apps/plugin-opener";
import * as oauth from "@fabianlars/tauri-plugin-oauth";
import type { auth } from "../server/auth"; // type-only

export const authClient = createDesktopClient<typeof auth>({
  baseURL: "https://api.example.com",
  tokens: strongholdTokens(store, { save: () => stronghold.save() }),
  receiver: oauthPluginReceiver(oauth),
  // or: deepLinkReceiver({ callbackURL: "myapp://auth/callback", onOpenUrl }),
  openExternal: openUrl,
});`;

export const desktopPage: DocPage = {
  slug: "integrations/desktop",
  title: "Electron and Tauri",
  description: "Sign-in in the user's own browser with PKCE, back through a loopback or deep link, and the session token in the OS keychain.",
  blocks: [
    installTabs("@authward/desktop @authward/client"),
    { type: "p", text: "That is for the app. Your server needs `@authward/core` and `@authward/expo`, which has the plugin." },
    { type: "p", text: "Desktop apps sign users in the way RFC 8252 asks: in the user's own browser, where their passwords and passkeys already are, never in a web view the app controls. The browser comes back to the app, and the app trades a one-time code for a session token with a PKCE verifier that never leaves it." },
    { type: "h2", text: "Server" },
    { type: "p", text: "Desktop apps use the same plugin as mobile apps. Turn on `loopback` for Electron, or for Tauri with `tauri-plugin-oauth`. A deep link only needs the app's scheme." },
    { type: "code", lang: "ts", filename: "server/auth.ts", code: server },
    { type: "p", text: "With `loopback: true` the plugin accepts `http://127.0.0.1:<port>/...` and `http://[::1]:<port>/...` with any port. It always refuses `localhost`, because a hosts file or DNS can point that name elsewhere, and loopback links with no port, a user name, or another way of writing the address." },
    { type: "h2", text: "Electron" },
    { type: "p", text: "Run the client in the main process, and send the renderer only what it needs over IPC, never the token." },
    { type: "code", lang: "ts", filename: "main/auth.ts", code: electron },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`host`", "`\"127.0.0.1\"`", "`\"127.0.0.1\"` or `\"::1\"`."],
        ["`timeout`", "`300`", "Seconds to wait for the browser."],
        ["`message`", "a short line", "The text the browser shows once it has handed the code on."],
      ],
    },
    { type: "p", text: "`loopbackReceiver` picks a free port, puts 128 random bits in the path, answers one `GET` to that exact path and host, and closes as soon as it has the link or the time runs out. Every other request gets a 404." },
    { type: "p", text: "`safeStorageTokens` encrypts the token with Electron's `safeStorage`: Keychain on macOS, DPAPI on Windows, the secret service on Linux. The file is readable only by the user. It refuses to save when there is no real keychain, rather than writing a token anyone who copies the file could use." },
    { type: "h2", text: "Tauri" },
    { type: "code", lang: "ts", filename: "src/auth.ts", code: tauri },
    { type: "p", text: "`oauthPluginReceiver` adds a random path to the plugin's port and ignores anything else that reaches it. `deepLinkReceiver` ignores links to other paths. On Windows and Linux, add the single-instance plugin so the link reaches the running app. `strongholdTokens` keeps the token in Stronghold's encrypted vault: `stronghold` is your loaded vault and `store` a store from one of its clients, both from `@tauri-apps/plugin-stronghold`." },
    { type: "h2", text: "Client" },
    {
      type: "table",
      head: ["Member", "What it does"],
      rows: [
        ["`desktop.signInSocial(name)`", "Signs in through the system browser and keeps the token."],
        ["`desktop.signInSso(email)`", "The same, through the SSO connection of a work email."],
        ["`desktop.linkSocial(name)`", "Links a provider to the signed-in user."],
        ["`desktop.hasToken()`", "True when a token is stored, without a network call."],
        ["`desktop.dispose()`", "Stops watching the session."],
      ],
    },
    { type: "p", text: "With React, import `createDesktopClient` from `@authward/desktop/react` to get `authClient.useSession()` too. Every other call, such as `signOut` or `getSession`, works as in the typed client, with the token sent as a bearer token. A receiver of your own only needs a `start()` that returns `{ callbackURL, wait(), close() }`." },
    {
      type: "table",
      head: ["Error code", "When"],
      rows: [
        ["`SIGN_IN_CANCELLED`", "The browser didn't come back in time."],
        ["`TWO_FACTOR_REQUIRED`", "The account has two-factor sign-in and the plugin has no `twoFactorPage`."],
        ["`NOT_CONFIGURED`", "`receiver` or `openExternal` was not passed."],
        ["`BROWSER_FAILED`", "The app could not listen for the sign-in or open the browser."],
        ["`TOKEN_STORAGE_FAILED`", "The token can't be saved, such as on Linux without a keyring."],
      ],
    },
    { type: "callout", tone: "note", text: "Another app can claim the same custom scheme on Windows and Linux. PKCE makes a stolen code useless, but prefer the loopback link where you can." },
    { type: "callout", tone: "warn", text: "Never sign users in inside a `BrowserWindow` or a Tauri web view. The app could read what they type, and providers such as Google block it." },
  ],
};
