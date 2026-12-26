"use client";

import { scenarios } from "@/lib/demo/scenarios";
import { placeOf } from "@/lib/demo/engine";

type Props = { active: string; disabled: boolean; onPick: (id: string) => void };

export function ScenarioPicker({ active, disabled, onPick }: Props) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-60">
      <legend className="mb-3 text-xs uppercase tracking-wider text-subtle">1. Pick who is signing in</legend>
      <div role="radiogroup" aria-label="Sign-in scenario" className="grid gap-2 sm:grid-cols-3">
        {scenarios.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === active}
            onClick={() => onPick(s.id)}
            className="rounded-lg border border-line px-4 py-3 text-left transition-colors hover:border-fg/25 aria-checked:border-fg/50 aria-checked:bg-fg/[0.05] disabled:cursor-not-allowed"
          >
            <span className="block text-sm font-medium">{s.label}</span>
            <span className="text-[11px] text-subtle">{s.device.ua} · {placeOf(s.device.ip)}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-subtle">
        {disabled ? "Sign out or start over to pick another case." : scenarios.find((s) => s.id === active)?.hint}
      </p>
    </fieldset>
  );
}
