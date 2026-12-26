import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  /** The side statement: the first part is bright, the rest is quiet. */
  lead: string;
  rest: string;
  links: readonly (readonly [label: string, href: string])[];
  /** Puts the frame on the right and the statement on the left. */
  flip?: boolean;
  children: ReactNode;
};

/** A headline over a large product frame, with one statement and its links beside it. */
export function Showcase({ title, lead, rest, links, flip = false, children }: Props) {
  return (
    <section className="overflow-x-clip">
      <div className="shell grid gap-x-6 gap-y-10 py-20 lg:grid-cols-12 lg:gap-y-12 lg:py-28">
        <h2 className={`heading max-w-[18ch] text-title lg:col-span-8 ${flip ? "lg:col-start-5" : ""}`}>{title}</h2>
        <div className={`relative min-w-0 lg:col-span-8 lg:row-start-2 ${flip ? "lg:col-start-5" : ""}`}>
          <div aria-hidden className="absolute -inset-x-12 -inset-y-16 -z-10 bg-fg opacity-[0.05] [mask-image:radial-gradient(closest-side,black,transparent)] dark:opacity-[0.13]" />
          {children}
        </div>
        <div className={`self-end lg:row-start-2 ${flip ? "lg:col-span-3 lg:col-start-1" : "lg:col-span-3 lg:col-start-10"}`}>
          <p className="max-w-[34ch] text-pretty text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] font-medium leading-[1.4] tracking-tight text-subtle">
            <span className="text-fg">{lead}</span> {rest}
          </p>
          <p className="mt-8 text-[15px] text-subtle">Read more</p>
          <ul className="mt-1">
            {links.map(([label, href]) => (
              <li key={href}><Link href={href} className="inline-flex min-h-9 items-center font-semibold transition-colors hover:text-muted">{label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
