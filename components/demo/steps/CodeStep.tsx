"use client";

import { useState, type FormEvent } from "react";
import { demoUser } from "@/lib/demo/flow";
import { CodeInput } from "./CodeInput";
import { buttonClass } from "@/components/ui/buttonStyles";

type Props = { code: string; onSubmit: (value: string, trust: boolean) => Promise<string | null> };

export function CodeStep({ code, onSubmit }: Props) {
  const [value, setValue] = useState("");
  const [trust, setTrust] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handle(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const result = await onSubmit(value, trust);
    setPending(false);
    setError(result);
    if (result) setValue("");
  }

  return (
    <div className="mx-auto max-w-sm">
      <h2 className="text-xl font-semibold">Check your email</h2>
      <p className="mt-1 text-sm text-muted">This device is new, so the library sent a six-digit code to {demoUser.email}.</p>
      <div className="mt-6 rounded-lg border border-dashed border-line bg-ink p-3 text-sm">
        <p className="text-[11px] uppercase tracking-wider text-subtle">Pretend inbox</p>
        <p className="mt-1">Your Acme sign-in code is <span className="font-mono font-semibold tracking-widest">{code}</span></p>
      </div>
      <form onSubmit={handle} className="mt-6">
        <CodeInput value={value} onChange={setValue} />
        <label className="mt-4 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={trust} onChange={(e) => setTrust(e.target.checked)} className="accent-current" />
          Trust this device for 30 days
        </label>
        {error ? <p role="alert" className="mt-3 text-sm text-red-500">{error}</p> : null}
        <button type="submit" disabled={value.length !== 6 || pending} className={buttonClass("solid", "md", "mt-6 w-full")}>
          {pending ? "Checking…" : "Verify code"}
        </button>
      </form>
    </div>
  );
}
