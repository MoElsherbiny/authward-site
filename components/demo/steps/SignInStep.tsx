"use client";

import { useState, type FormEvent } from "react";
import { demoUser } from "@/lib/demo/flow";
import { Field } from "./Field";
import { buttonClass } from "@/components/ui/buttonStyles";

export function SignInStep({ onSubmit }: { onSubmit: (email: string, password: string) => Promise<string | null> }) {
  const [email, setEmail] = useState(demoUser.email);
  const [password, setPassword] = useState(demoUser.password);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handle(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const result = await onSubmit(email.trim(), password);
    setPending(false);
    setError(result);
  }

  return (
    <form onSubmit={handle} noValidate className="mx-auto max-w-sm">
      <h2 className="text-xl font-semibold">Sign in to Acme</h2>
      <p className="mt-1 text-sm text-muted">A sample app running Authward in this page.</p>
      <div className="mt-6 space-y-4">
        <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="off" />
        <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete="off" />
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-red-500">{error}</p> : null}
      <button type="submit" disabled={pending} className={buttonClass("solid", "md", "mt-6 w-full")}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-4 rounded-md border border-dashed border-line px-3 py-2 text-[11px] text-subtle">
        Demo details: {demoUser.email} / {demoUser.password}
      </p>
    </form>
  );
}
