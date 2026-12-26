"use client";

import { scenarios } from "@/lib/demo/scenarios";
import { placeOf } from "@/lib/demo/engine";

type Props = { active: string; disabled: boolean; onPick: (id: string) => void };

export function ScenarioPicker({ active, disabled, onPick }: Props) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-60">
      <legend className="mb-4 text-xl font-semibold">Pick who is signing in</legend>
      <div role="radiogroup" aria-label="Sign-in scenario" className="grid overflow-hidden rounded-xl border border-line bg-panel max-sm:divide-y max-sm:divide-line sm:grid-cols-3 sm:divide-x sm:divide-line">
        {scenarios.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === active}
            onClick={() => onPick(s.id)}
            className="px-5 py-5 text-start transition-colors hover:bg-raised aria-checked:bg-raised aria-checked:shadow-[inset_0_2px_0_var(--fg)] focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed"
          >
            <span className="block text-lg font-semibold leading-snug">{s.label}</span>
            <span className="mt-1 block text-sm opacity-80">{s.device.ua} · {placeOf(s.device.ip)}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-[15px] text-muted">
        {disabled ? "Sign out or start over to pick another case." : scenarios.find((s) => s.id === active)?.hint}
      </p>
    </fieldset>
  );
}
