import type { Step } from "@/lib/demo/flow";

const stages = [
  { label: "Password", steps: ["sign-in"] },
  { label: "Risk check", steps: ["checking"] },
  { label: "Code", steps: ["code", "blocked"] },
  { label: "Session", steps: ["sessions"] },
] as const;

export function FlowProgress({ step }: { step: Step }) {
  const current = stages.findIndex((s) => (s.steps as readonly string[]).includes(step));
  return (
    <ol className="flex items-center gap-2 text-[11px] uppercase tracking-wider" aria-label="Progress">
      {stages.map((stage, i) => (
        <li key={stage.label} className="flex items-center gap-2" aria-current={i === current ? "step" : undefined}>
          <span className={`h-1.5 w-1.5 rounded-full ${i <= current ? "bg-fg" : "bg-fg/20"}`} />
          <span className={i === current ? "text-fg" : "text-subtle"}>{stage.label}</span>
          {i < stages.length - 1 ? <span aria-hidden className="h-px w-4 bg-line sm:w-8" /> : null}
        </li>
      ))}
    </ol>
  );
}
