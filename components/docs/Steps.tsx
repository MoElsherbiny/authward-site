import { CodeBlock } from "@/components/ui/CodeBlock";
import { slugify } from "@/lib/docs/slugify";
import type { CodeSpec } from "@/lib/docs/types";
import { Inline } from "./Inline";

type Step = { title: string; text?: string; code?: CodeSpec };

export function Steps({ items }: { items: Step[] }) {
  return (
    <ol className="my-6 list-none ps-0!">
      {items.map((step, i) => (
        <li key={step.title} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-6 sm:grid-cols-[4rem_1fr]">
          <span className="pixel text-3xl text-zero sm:text-4xl">
            {i + 1}
          </span>
          <div className="min-w-0 [&>:last-child]:mb-0"><h3 id={slugify(`${i + 1} ${step.title}`)} className="mt-0!">{step.title}</h3>
          {step.text ? <p><Inline text={step.text} /></p> : null}
          {step.code ? <CodeBlock {...step.code} /> : null}</div>
        </li>
      ))}
    </ol>
  );
}
