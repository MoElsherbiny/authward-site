"use client";

import { useId } from "react";

type Props = { label: string; type: string; value: string; onChange: (value: string) => void; autoComplete?: string };

export function Field({ label, type, value, onChange, autoComplete }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-line bg-ink px-3 py-2 text-sm outline-none transition focus:border-fg/40 focus:ring-2 focus:ring-fg/10"
      />
    </div>
  );
}
