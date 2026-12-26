"use client";

import { useId } from "react";

type Props = { label: string; type: string; value: string; onChange: (value: string) => void; autoComplete?: string };

export function Field({ label, type, value, onChange, autoComplete }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-md border border-fg/40 bg-ink px-4 text-base"
      />
    </div>
  );
}
