import type { DocPage } from "../types";
import { installTabs } from "../helpers";

const server = `import { createAuth } from "@authward/core";
import { expo } from "@authward/expo/server";

export const auth = createAuth({
  // ...
  trustedOrigins: ["https://example.com"],
  session: { bearer: true },
  plugins: [expo({ schemes: ["myapp"] })],
});`;

const client = `import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import { AppState } from "react-native";
import { expoCrypto, secureStoreTokens } from "@authward/expo";
import { createExpoClient } from "@authward/expo/react";
import type { auth } from "../server/auth"; // type-only

export const authClient = createExpoClient<typeof auth>({
  baseURL: "https://api.example.com",
  tokens: secureStoreTokens(SecureStore),
  callbackURL: "myapp://auth/callback",
  browser: WebBrowser,
  crypto: expoCrypto(Crypto),
  appState: AppState,
});`;

const social = `const { error } = await authClient.expo.signInSocial("github");
if (error?.code === "SIGN_IN_CANCELLED") return;`;

const storage = `secureStoreTokens(SecureStore, {
  key: "authward.session_token",
  requireAuthentication: false,
  authenticationPrompt: "Unlock to continue",
});`;

const lock = `import * as LocalAuthentication from "expo-local-authentication";
import { createBiometricLock } from "@authward/expo";

export const lock = createBiometricLock({
  localAuth: LocalAuthentication,
  appState: AppState,
  lockAfter: 300,
  allowPasscode: true,
});

await lock.unlock("Unlock Acme");
lock.subscribe((locked) => setLocked(locked));`;

const magicLink = `await authClient.expo.signInMagicLink({ email: "ada@example.com" });

// Where the app receives links, such as with Linking.useLinkingURL()
const result = await authClient.expo.handleLink(url);
if (result && !result.error) router.replace("/home");`;

const passkeys = `import Passkey from "react-native-passkey";

const authClient = createExpoClient<typeof auth>({ ...options, passkey: Passkey });

await authClient.expo.addPasskey("iPhone"); // for the signed-in user
await authClient.expo.signInWithPasskey();
await authClient.expo.signInWithPasskey({ use: "two-factor" }); // as the second step`;

export const expoPage: DocPage = {
  slug: "integrations/expo",
  title: "React Native and Expo",
  description: "Secure token storage, social sign-in in the system browser with PKCE, passkeys, a biometric lock and foreground refresh.",
  blocks: [
    { type: "p", text: "A mobile app has no browser cookies, so it keeps the session token in the phone's secure storage and signs in with providers through the system browser. Install the client in the app and `@authward/expo` on the server too, because the plugin comes from the same package." },
    installTabs("@authward/expo @authward/client"),
    { type: "code", lang: "bash", code: "npx expo install expo-secure-store expo-web-browser expo-crypto" },
    { type: "p", text: "`expo-local-authentication` is needed only for the biometric lock, and a native passkey module such as `react-native-passkey` only for passkeys." },
    { type: "h2", text: "Server" },
    { type: "p", text: "Turn on bearer sessions and add the plugin. List the app's custom scheme, or use a universal link on a trusted origin." },
    { type: "code", lang: "ts", filename: "server/auth.ts", code: server },
    {
      type: "table",
      head: ["Option", "Default", "What it does"],
      rows: [
        ["`schemes`", "none", "Custom URL schemes the sign-in may return to, such as `myapp`."],
        ["`codeExpiresIn`", "`60`", "Seconds the app has to exchange its one-time code, from 10 to 300."],
        ["`twoFactorPage`", "none", "A page on a trusted origin that finishes two-factor sign-in. It gets `challenge`, `methods` and `next` in the query, and sends the browser to `next` when done."],
        ["`loopback`", "`false`", "Also allow desktop apps' `http://127.0.0.1:<port>` links. See Electron and Tauri."],
      ],
    },
    { type: "p", text: "The plugin refuses to start without `session.bearer`. Schemes such as `http`, `https`, `javascript`, `data`, `file` and `intent` are refused, because they would send the code to a web page or run it." },
    { type: "h2", text: "App" },
    { type: "code", lang: "ts", filename: "lib/auth.ts", code: client },
    { type: "p", text: "Use it like any typed client: `authClient.signIn.email(...)`, the `authClient.useSession()` hook, and every plugin route. The hook comes with `@authward/expo/react`; `createExpoClient` from `@authward/expo` is the same client without React. The token goes in an `Authorization: Bearer` header, and only to `baseURL`'s origin." },
    {
      type: "table",
      head: ["Option", "What it does"],
      rows: [
        ["`baseURL`", "The auth server's absolute origin."],
        ["`tokens`", "Where the token lives: `secureStoreTokens(SecureStore)`."],
        ["`callbackURL`", "The app link social sign-in returns to."],
        ["`browser`", "`expo-web-browser`, for social sign-in."],
        ["`crypto`", "`expoCrypto(Crypto)`, or the platform's Web Crypto when it has one."],
        ["`appState`", "React Native's `AppState`, to refresh the session in the foreground."],
        ["`passkey`", "A native passkey module, for passkey sign-in."],
      ],
    },
    { type: "h2", text: "Social sign-in" },
    { type: "code", lang: "ts", code: social },
    {
      type: "steps",
      items: [
        { title: "The app makes a PKCE verifier", text: "Only its SHA-256 challenge leaves the app." },
        { title: "The system browser signs in", text: "The server keeps the flow in an encrypted cookie in that browser, not in the app." },
        { title: "The server hands over a one-time code", text: "It lasts `codeExpiresIn` seconds. The browser itself is never signed in, and someone already signed in to your website there stays signed in." },
        { title: "The app exchanges the code", text: "With its verifier, for a session token that goes into secure storage." },
      ],
    },
    { type: "callout", tone: "note", text: "A universal link such as `https://example.com/auth/callback` is the safest return address, because another app can claim the same custom scheme. PKCE stops that app from using a stolen code, but a universal link stops it from receiving one." },
    {
      type: "table",
      head: ["Error code", "When"],
      rows: [
        ["`SIGN_IN_CANCELLED`", "The person closed the browser."],
        ["`INVALID_CALLBACK`", "The browser came back to another link, or with no code."],
        ["`TWO_FACTOR_REQUIRED`", "The account has two-factor sign-in and no `twoFactorPage` is set."],
        ["`NOT_CONFIGURED`", "`browser`, `callbackURL` or `crypto` was not passed."],
        ["`BROWSER_FAILED`", "The system browser could not be opened."],
        ["`TOKEN_STORAGE_FAILED`", "The device can't save the token. The new session is signed out again."],
      ],
    },
    { type: "p", text: "A code works once, even when the verifier is wrong, and the exchange is rate limited. Provider errors such as `ACCESS_DENIED` come back as they are, in capitals." },
    { type: "p", text: "`authClient.expo.signInSso(\"ada@acme.com\")` works the same way for a company's [SSO](/docs/plugins/sso), and `authClient.expo.linkSocial(\"github\")` links a provider to the signed-in user." },
    { type: "h2", text: "Magic links" },
    { type: "p", text: "With the [magic link](/docs/plugins/magic-link) plugin on the server, the emailed link can end in the app. Give `handleLink` every link the app receives; it answers `null` for links that aren't its own." },
    { type: "code", lang: "ts", code: magicLink },
    { type: "h2", text: "Storage" },
    { type: "code", lang: "ts", code: storage },
    { type: "p", text: "The token is stored with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, so it is never backed up or moved to another device, and can't be read while the phone is locked. Set `requireAuthentication` to ask for Face ID or a fingerprint on every read. Sign-out, and a session the server no longer knows, both clear it." },
    { type: "h2", text: "Biometric lock" },
    { type: "code", lang: "ts", filename: "lib/lock.ts", code: lock },
    { type: "p", text: "The lock starts locked, and locks again after `lockAfter` seconds in the background. With `allowPasscode: false` it never falls back to the device passcode, and stays locked when no fingerprint or face is enrolled." },
    { type: "callout", tone: "warn", text: "The lock hides the app's screens. The server session stays valid until it expires or the person signs out." },
    { type: "h2", text: "Passkeys" },
    { type: "code", lang: "ts", code: passkeys },
    { type: "p", text: "These use the passkey plugin's routes. The app's domain has to be associated with the server's `rpID`: an `apple-app-site-association` file on iOS and `assetlinks.json` on Android." },
    { type: "h2", text: "Foreground refresh" },
    { type: "p", text: "With `appState`, the session is fetched again each time the app returns to the foreground, so a session revoked on another device signs the app out. `authClient.expo.dispose()` stops watching." },
    { type: "h2", text: "Related pages" },
    { type: "list", items: ["[Mobile apps](/docs/guides/mobile) puts these steps in order.", "[Prebuilt UI](/docs/ui/components) has the screens for React Native.", "[Electron and Tauri](/docs/integrations/desktop) for desktop apps."] },
  ],
};
