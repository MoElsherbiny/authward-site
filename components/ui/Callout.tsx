import type { ReactNode } from "react";

type Tone = "note" | "warn";

const styles: Record<Tone, { label: string; tag: string }> = {
  note: { label: "Note", tag: "bg-zero" },
  warn: { label: "Warning", tag: "bg-one" },
};

export function Callout({ tone = "note", children }: { tone?: Tone; children: ReactNode }) {
  const style = styles[tone];
  return (
    <div className="my-6 border border-line bg-panel px-5 pb-5 leading-7">
      <span className={`mb-3 inline-block px-2 text-sm font-semibold text-ink ${style.tag}`}>{style.label}</span>
      <div>{children}</div>
    </div>
  );
}
