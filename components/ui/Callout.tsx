import type { ReactNode } from "react";

type Tone = "note" | "warn";

const styles: Record<Tone, { label: string; tag: string }> = {
  note: { label: "Note", tag: "text-zero" },
  warn: { label: "Warning", tag: "text-one" },
};

export function Callout({ tone = "note", children }: { tone?: Tone; children: ReactNode }) {
  const style = styles[tone];
  return (
    <div className="my-6 rounded-lg border border-line bg-panel px-5 py-4 leading-7">
      <p className={`mb-1! block text-sm font-semibold ${style.tag}`}>{style.label}</p>
      <div>{children}</div>
    </div>
  );
}
