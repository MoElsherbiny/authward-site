import type { ReactNode } from "react";

type Tone = "note" | "warn";

const styles: Record<Tone, { box: string; label: string }> = {
  note: { box: "border-line bg-panel", label: "Note" },
  warn: { box: "border-amber-500/30 bg-amber-500/[0.06]", label: "Warning" },
};

export function Callout({ tone = "note", children }: { tone?: Tone; children: ReactNode }) {
  const style = styles[tone];
  return (
    <div className={`my-5 rounded-lg border px-4 py-3 text-sm leading-6 ${style.box}`}>
      <span className="me-2 text-[11px] uppercase tracking-wider text-subtle">{style.label}</span>
      {children}
    </div>
  );
}
