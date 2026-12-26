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
    <ol className="grid grid-cols-4 gap-2 text-sm" aria-label="Progress">
      {stages.map((stage, i) => (
        <li key={stage.label} className={`border-t-2 pt-2 ${i <= current ? "border-zero" : "border-line"}`} aria-current={i === current ? "step" : undefined}>
          <span className={i === current ? "text-fg" : "text-subtle"}>{stage.label}</span>
        </li>
      ))}
    </ol>
  );
}
