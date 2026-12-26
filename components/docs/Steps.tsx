import { CodeBlock } from "@/components/ui/CodeBlock";
import { slugify } from "@/lib/docs/slugify";
import type { CodeSpec } from "@/lib/docs/types";
import { Inline } from "./Inline";

type Step = { title: string; text?: string; code?: CodeSpec };

export function Steps({ items }: { items: Step[] }) {
  return (
    <ol className="relative my-6 ms-3 list-none border-s border-line ps-0">
      {items.map((step, i) => (
        <li key={step.title} className="relative pb-6 ps-8 last:pb-0">
          <span className="absolute -start-3 top-0 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-ink text-xs">
            {i + 1}
          </span>
          <h3 id={slugify(`${i + 1} ${step.title}`)} className="mt-0!">{step.title}</h3>
          {step.text ? <p><Inline text={step.text} /></p> : null}
          {step.code ? <CodeBlock {...step.code} /> : null}
        </li>
      ))}
    </ol>
  );
}
