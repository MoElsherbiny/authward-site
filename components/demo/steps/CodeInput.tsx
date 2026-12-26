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
            className={`flex h-14 w-12 min-w-0 items-center justify-center rounded-md border bg-ink heading text-3xl transition-colors ${i === Math.min(value.length, 5) ? "border-fg/40 group-focus-within:border-zero" : "border-line"}`}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}
