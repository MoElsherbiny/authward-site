/** Code samples shared by the landing page and the docs. */

export const serverCode = `import { createAuth } from "@authward/core";
import { drizzleAdapter } from "@authward/drizzle";
import { riskChecks, trustedDevices, twoFactor } from "@authward/plugins";
import { db } from "./db";
import { sendEmail } from "./email";

export const auth = createAuth({
  secret: process.env.AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
  plugins: [
    twoFactor({
      otp: { sendCode: ({ email, code }) => sendEmail(email, \`Your code: \${code}\`) },
    }),
    trustedDevices({ days: 30 }),
    riskChecks({ impossibleTravel: { maxSpeedKmh: 900 } }),
  ],
});`;

export const routeCode = `import { auth } from "@/lib/auth";
import { toNextJsHandler } from "@authward/next";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } = toNextJsHandler(auth);`;

export const clientCode = `"use client";
import { createAuthClient } from "@authward/client/react";
import type { auth } from "@/lib/auth";

const authClient = createAuthClient<typeof auth>();

export function Profile() {
  const { data: session } = authClient.useSession();
  return <p>Signed in as {session?.user.email}</p>;
}`;

export const workerCode = `import { Hono } from "hono";
import { createAuth } from "@authward/core";
import {
  CLOUDFLARE_IP_HEADERS,
  d1Adapter,
  durableObjectRateLimit,
  workersAuth,
} from "@authward/workers";

export { AuthwardStore } from "@authward/workers";

const getAuth = workersAuth((env: Env) =>
  createAuth({
    secret: env.AUTH_SECRET,
    database: d1Adapter(env.DB),
    emailAndPassword: { enabled: true },
    rateLimit: { store: durableObjectRateLimit(env.AUTH_STORE) },
    advanced: { ipAddressHeaders: CLOUDFLARE_IP_HEADERS },
  }),
);

const app = new Hono<{ Bindings: Env }>();
app.all("/api/auth/*", (c) => getAuth(c.env).handler(c.req.raw));

export default app;`;

/** The files of the first-time guide. Installation and basic usage show them. */
export const dbCode = `import { drizzle } from "drizzle-orm/node-postgres";

const open = () => drizzle(process.env.DATABASE_URL!);

// Next.js loads this file again after each edit. One shared pool keeps old ones from piling up.
const shared = globalThis as typeof globalThis & { db?: ReturnType<typeof open> };
shared.db ??= open();

export const db = shared.db;`;

export const firstAuthCode = `import { createAuth } from "@authward/core";
import { drizzleAdapter } from "@authward/drizzle";
import { db } from "./db";

export const auth = createAuth({
  appName: "My app",
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
});`;

export const drizzleConfigCode = `import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env.local"); // Drizzle Kit doesn't read it by itself

export default defineConfig({
  dialect: "postgresql",
  schema: "./auth-schema.ts", // add your own schema files here too
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});`;

export const tablesCode = `npx @authward/cli generate    # writes auth-schema.ts
npx drizzle-kit generate      # writes the SQL to drizzle/
npx drizzle-kit migrate       # runs it`;

export const authClientCode = `import { createAuthClient } from "@authward/client/react";
import type { auth } from "./auth"; // types only, so no server code reaches the browser

export const authClient = createAuthClient<typeof auth>();`;

export const signInPageCode = `"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [isNew, setIsNew] = useState(true);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const { error } = isNew
      ? await authClient.signUp.email({ name: String(form.get("name")), email, password })
      : await authClient.signIn.email({ email, password });
    if (error) setMessage(error.message);
    else router.push("/dashboard");
  }

  return (
    <form onSubmit={submit}>
      <h1>{isNew ? "Create an account" : "Sign in"}</h1>
      {isNew && <input name="name" aria-label="Name" placeholder="Name" autoComplete="name" required />}
      <input name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="username" required />
      <input
        name="password"
        type="password"
        aria-label="Password"
        placeholder="Password"
        autoComplete={isNew ? "new-password" : "current-password"}
        minLength={isNew ? 15 : undefined}
        required
      />
      <button type="submit">{isNew ? "Create account" : "Sign in"}</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>
        {isNew ? "I have an account" : "I need an account"}
      </button>
      <p role="alert">{message}</p>
    </form>
  );
}`;

export const dashboardPageCode = `import { getSession } from "@authward/next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const session = await getSession(auth, await headers());
  if (!session) redirect("/sign-in");

  return (
    <main>
      <h1>Hello {session.user.name}</h1>
      <SignOutButton />
    </main>
  );
}`;

export const signOutButtonCode = `"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
  }

  return <button onClick={signOut}>Sign out</button>;
}`;
