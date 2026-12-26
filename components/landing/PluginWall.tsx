"use client";

import Link from "next/link";
import { useState } from "react";
import { pluginCatalog } from "@/lib/content/plugins";

const intro = { name: "Add only what you need", summary: "Each plugin brings its endpoints, tables and client methods." };

/** Every plugin by name. Pointing at one, or focusing it, says what it does. */
export function PluginWall() {
  const [shown, setShown] = useState<{ name: string; summary: string }>(intro);
  return (
    <section className="ground-one bg-ink text-fg">
      <div className="shell py-20 lg:py-28">
        <div className="grid gap-x-8 gap-y-4 border-b-2 border-fg pb-6 lg:grid-cols-12 lg:items-end">
          <h2 className="pixel text-title lg:col-span-7">{pluginCatalog.length} plugins</h2>
          <div className="min-h-20 lg:col-span-5">
            <p className="font-semibold">{shown.name}</p>
            <p className="mt-1 text-pretty text-lg leading-snug">{shown.summary}</p>
          </div>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-6 sm:gap-x-9" onMouseLeave={() => setShown(intro)}>
          {pluginCatalog.map((plugin) => (
            <li key={plugin.slug}>
              <Link
                href={`/docs/plugins/${plugin.slug}`}
                onMouseEnter={() => setShown(plugin)}
                onFocus={() => setShown(plugin)}
                className="pixel inline-flex min-h-11 items-center text-[clamp(1.375rem,0.9rem+1.9vw,2.75rem)] leading-[1.3]! decoration-[3px] underline-offset-[6px] hover:underline focus-visible:underline"
              >
                {plugin.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/docs/plugins" className="mt-10 inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-4">Read about every plugin</Link>
      </div>
    </section>
  );
}
