"use client";

import { useEffect, useRef, useState } from "react";
import { flowSteps } from "@/lib/content/landing";
import { Bit } from "./Bit";

function Readout({ index }: { index: number }) {
  const step = flowSteps[index] ?? flowSteps[0];
  return (
    <>
      <p className="pixel text-[clamp(3.25rem,1rem+7vw,7.5rem)]">{step.readout}</p>
      <p className="mt-5 max-w-[36ch] text-pretty text-muted">{step.note}</p>
    </>
  );
}

function Register({ count }: { count: number }) {
  return (
    <div aria-hidden className="flex gap-3 text-[2.5rem]">
      {flowSteps.map((step, i) => <Bit key={step.title} on={i < count} className="[&_span]:text-fg! data-[on=false]:opacity-45" />)}
    </div>
  );
}

/** The four steps scroll past while the server's readout stays and changes. */
export function Chapters() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="bg-ink">
      <div className="shell grid gap-x-8 pt-24 lg:grid-cols-12 lg:pt-0">
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)] lg:flex-col lg:justify-between lg:py-16">
            <div>
              <h2 className="pixel text-title">Four steps on every <span className="whitespace-nowrap">sign-in</span></h2>
              <p className="mt-5 max-w-[52ch] text-pretty text-lead leading-normal text-muted">
                The extra checks run on the server in a few milliseconds. People with a known device never see them.
              </p>
            </div>
            <div aria-hidden className="max-lg:hidden"><Readout index={active} /></div>
            <div className="max-lg:hidden"><Register count={active + 1} /></div>
          </div>
        </div>
        <ol ref={list} className="mt-6 lg:col-span-5 lg:mt-0 lg:py-[22svh]">
          {flowSteps.map((step, i) => (
            <li key={step.title} className="border-t border-line py-10 last:pb-24 lg:flex lg:min-h-[64svh] lg:flex-col lg:justify-center lg:border-0 lg:py-0 lg:last:pb-0">
              <h3 className="text-2xl font-semibold tracking-tight lg:text-[2rem]">{step.title}</h3>
              <p className="mt-3 max-w-[40ch] text-pretty text-lg leading-relaxed text-muted">{step.body}</p>
              <div className="mt-8 lg:hidden">
                <Readout index={i} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
