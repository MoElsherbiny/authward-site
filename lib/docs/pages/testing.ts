import { installTabs } from "../helpers";
import type { DocPage } from "../types";

export const testingPage: DocPage = {
  slug: "guides/testing",
  title: "Testing your app",
  description: "Test protected routes, sign-in flows, emails and Playwright browser sessions with @authward/test-utils/app.",
  blocks: [
    { type: "p", text: "`@authward/test-utils/app` gives your tests a ready auth instance, users, signed-in requests and an in-memory email inbox. It works with Vitest, Jest, Node's test runner or any other runner." },
    installTabs("-D @authward/test-utils @authward/memory"),
    { type: "h2", text: "Test a protected route" },
    { type: "p", text: "`createTestAuth` accepts the same options as `createAuth`. It fills in a random secret, a fast password hasher and an inbox instead of an email provider, and turns rate limits off. Anything you pass explicitly wins." },
    {
      type: "code",
      lang: "ts",
      filename: "report.test.ts",
      code: `import { memoryAdapter } from "@authward/memory";
import { admin } from "@authward/plugins/admin";
import { createTestAuth } from "@authward/test-utils/app";

const { auth, signInAs } = createTestAuth({ database: memoryAdapter(), plugins: [admin()] });
const app = createApp(auth); // your app factory, given the auth instance

test("only admins see the report", async () => {
  const boss = await signInAs({ role: "admin" });
  const person = await signInAs();

  expect((await app.request("/report", { headers: boss.headers })).status).toBe(200);
  expect((await app.request("/report", { headers: person.headers })).status).toBe(403);
  expect((await app.request("/report")).status).toBe(401);
});`,
    },
    { type: "p", text: "`signInAs` creates a user when you pass fields or nothing, and signs in an existing one when you pass a user or an id. It writes the session straight to the database, skipping the sign-in form, two-factor and lockout. `headers` includes both the session cookie and your app's `Origin`, so write requests pass CSRF checks." },
    { type: "p", text: "`createUser` creates a user without signing in. Pass `password` when testing sign-in forms directly. Users start with a verified email unless you pass `emailVerified: false`." },
    { type: "h2", text: "Test your own auth file" },
    { type: "p", text: "To exercise the real `auth` instance exported by your app, point it at a dedicated test database and wrap it with `testHelpers`. Never point test helpers at a live database." },
    {
      type: "code",
      lang: "ts",
      filename: "helpers.test.ts",
      code: `import { testHelpers } from "@authward/test-utils/app";
import { auth } from "@/lib/auth";

const { signInAs } = testHelpers(auth);`,
    },
    { type: "p", text: "If password hashing slows down a large test suite, set `emailAndPassword.password` to `plainTextHasher` from `@authward/test-utils/app` in the test environment only." },
    { type: "h2", text: "Read captured emails" },
    {
      type: "code",
      lang: "ts",
      filename: "reset.test.ts",
      code: `import { memoryAdapter } from "@authward/memory";
import { createTestAuth } from "@authward/test-utils/app";

const { auth, createUser, inbox } = createTestAuth({ database: memoryAdapter() });
await createUser({ email: "ada@example.com", password: "the first passphrase" });

await auth.api.requestPasswordReset({ body: { email: "ada@example.com" } });
// Wait for background delivery, then read the latest message:
const { url, code } = inbox.last("reset-password", "ada@example.com");`,
    },
    { type: "p", text: "`url` is the link from the email and `code` is its token or code. Built-in kinds are `reset-password`, `verify-email`, `security-notice`, `delete-account` and `change-email`. For plugins, create the inbox first and wire `inbox.capture(...)`:" },
    {
      type: "code",
      lang: "ts",
      filename: "otp.test.ts",
      code: `import { memoryAdapter } from "@authward/memory";
import { emailOtp } from "@authward/plugins/email-otp";
import { createInbox, createTestAuth } from "@authward/test-utils/app";

const inbox = createInbox();
const { auth } = createTestAuth({
  database: memoryAdapter(),
  inbox,
  plugins: [emailOtp({ sendVerificationOTP: inbox.capture("email-otp") })],
});`,
    },
    { type: "h2", text: "Sign in a browser (Playwright)" },
    { type: "p", text: "`signInAs` returns `cookies` in the exact shape Playwright expects:" },
    {
      type: "code",
      lang: "ts",
      code: `const { cookies } = await signInAs({ email: "ada@example.com" });
await context.addCookies([...cookies]);
await page.goto("/account");`,
    },
    { type: "p", text: "The auth instance used in the test and the server handling the page must share the same database, `baseURL` and `secret`." },
    { type: "h2", text: "Move the clock" },
    { type: "p", text: "Authward reads time from `Date`, so fake timers work. Fake only `Date` so promises that rely on real timers do not stall:" },
    {
      type: "code",
      lang: "ts",
      code: `vi.useFakeTimers({ toFake: ["Date"] });
const { headers } = await signInAs();
vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);
expect(await auth.api.getSession({ headers })).toBeNull();
vi.useRealTimers();`,
    },
  ],
};
