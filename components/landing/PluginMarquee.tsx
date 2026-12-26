import Link from "next/link";
import { marqueeRows } from "@/lib/content/plugins";
import { SectionHeading } from "./SectionHeading";

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-mask overflow-hidden">
      <ul className={`flex w-max gap-3 ${reverse ? "animate-marquee-reverse" : "animate-marquee"} hover:[animation-play-state:paused]`}>
        {doubled.map((name, i) => (
          <li key={`${name}-${i}`} aria-hidden={i >= items.length} className="whitespace-nowrap rounded-full border border-line bg-panel px-4 py-2 text-xs">
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PluginMarquee() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-7xl px-6 pt-16 sm:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <SectionHeading eyebrow="Plugins" title="Add only what you need" body="Each plugin brings its endpoints, tables and client methods." />
          <Link href="/docs/plugins" className="text-xs uppercase tracking-wider text-subtle hover:text-fg">Browse all →</Link>
        </div>
      </div>
      <div className="mt-12 space-y-3 pb-16 sm:pb-24">
        {marqueeRows.map((row, i) => <Row key={i} items={row} reverse={i % 2 === 1} />)}
      </div>
    </section>
  );
}
