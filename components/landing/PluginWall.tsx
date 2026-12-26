"use client";

import Link from "next/link";
import { useState } from "react";
import { pluginCatalog } from "@/lib/content/plugins";

const intro = { name: "Add only what you need", summary: "Each plugin brings its endpoints, tables and client methods." };

/** Every plugin in one grid. Pointing at one, or focusing it, says what it does. */
export function PluginWall() {
  const [shown, setShown] = useState<{ name: string; summary: string }>(intro);
  return (
    <section>
      <div className="shell py-20 lg:py-28">
        <div className="grid gap-x-6 gap-y-4 lg:grid-cols-12 lg:items-end">
          <h2 className="heading text-title lg:col-span-7">{pluginCatalog.length} plugins, added one at a time</h2>
          <div className="min-h-[5.5rem] lg:col-span-4 lg:col-start-9">
            <p className="font-semibold">{shown.name}</p>
            <p className="mt-1 text-pretty text-lead leading-[1.5] text-muted">{shown.summary}</p>
          </div>
        </div>
        <ul className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-ink sm:grid-cols-3 lg:grid-cols-6" onMouseLeave={() => setShown(intro)}>
          {pluginCatalog.map((plugin) => (
            <li key={plugin.slug} className="-mb-px -me-px border-b border-e border-line">
              <Link
                href={`/docs/plugins/${plugin.slug}`}
                onMouseEnter={() => setShown(plugin)}
                onFocus={() => setShown(plugin)}
                className="flex min-h-16 items-center px-4 text-[15px] font-semibold transition-colors [overflow-wrap:anywhere] hover:bg-raised focus-visible:outline-offset-[-2px] lg:min-h-20 lg:px-5"
              >
                {plugin.name}
              </Link>
            </li>
          ))}
          <li className="-mb-px -me-px border-b border-e border-line sm:col-span-3">
            <Link href="/docs/plugins" className="flex h-full min-h-16 items-center px-4 text-[15px] font-semibold text-muted transition-colors hover:bg-raised hover:text-fg focus-visible:outline-offset-[-2px] lg:px-5">All plugins →</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
