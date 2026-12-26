"use client";

import { useRef } from "react";

type Props = { value: string; onChange: (value: string) => void };

/** Six boxes backed by one real input, so paste and screen readers just work. */
export function CodeInput({ value, onChange }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  return (
    <div className="group relative" onClick={() => ref.current?.focus()}>
      <label htmlFor="otp" className="sr-only">Six-digit code</label>
      <input
        ref={ref}
        id="otp"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="peer absolute inset-0 opacity-0"
      />
      <div aria-hidden className="flex justify-between gap-2">
        {digits.map((d, i) => (
          <span
            key={i}
            className={`flex h-12 w-11 items-center justify-center rounded-md border bg-ink font-mono text-lg transition ${i === Math.min(value.length, 5) ? "border-fg/30 group-focus-within:border-fg/60 shadow-[0_0_14px_-4px_var(--glow)]" : "border-line"}`}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}
