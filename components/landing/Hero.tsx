"use client";

import { useEffect, useRef, useState } from "react";
import { BattleBand } from "@/components/battle/BattleBand";
import { usePaused } from "@/components/battle/useBattle";
import { Button } from "@/components/ui/Button";
import { useDirector, type Mood } from "@/components/war/useDirector";
import { WarField } from "@/components/war/WarField";
import { site } from "@/lib/site";
import type { War } from "@/lib/war";
import { BrandStrip } from "./BrandStrip";
import { SignInConsole } from "./SignInConsole";

/** The light behind the battle takes the colour of the side that is winning. */
const glow: Record<Mood, string> = {
  calm: "var(--zero)",
  even: "color-mix(in oklab, var(--zero), var(--one))",
  attack: "var(--one)",
  won: "var(--zero)",
};

/** True while the element is on screen and the visitor allows motion. */
function useOnStage(ref: React.RefObject<HTMLElement | null>): boolean {
  const paused = usePaused();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(Boolean(entry?.isIntersecting)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return seen && !paused;
}

/** The headline, the battle beside it with a war behind, and the panel that says how each sign-in ends. */
export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  const [war, setWar] = useState<War | null>(null);
  const running = useOnStage(stage);
  const scene = useDirector(war, running);

  return (
    <section className="relative flex flex-col overflow-x-clip lg:min-h-[calc(100svh-4rem)]">
      <WarField stage={stage} center={center} running={running} onReady={setWar} />
      <div ref={stage} className="shell relative grid flex-1 items-center gap-y-10 py-12 lg:grid-cols-12 lg:gap-x-6 lg:py-8">
        <div data-war="0.1" className="lg:col-span-5">
          <a
            href={site.releaseNotes}
            target="_blank"
            rel="noreferrer"
            className="mb-4 inline-flex min-h-10 items-center gap-2 text-[15px] text-muted transition-colors hover:text-fg"
          >
            <span aria-hidden className="h-2 w-2 bg-zero" />
            <span><span className="font-semibold text-fg">Authward {site.version}</span> is on npm. Release notes</span>
          </a>
          <h1 className="heading text-display">Auth that checks who is signing in</h1>
          <p className="mt-6 max-w-[42ch] text-pretty text-lead leading-[1.6] text-muted">
            A right password is not the right person. Authward scores every sign-in, asks for a code when one looks unusual, and keeps users in your own database.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/docs/installation">Get started</Button>
            <Button href="/demo" variant="ghost">Try the demo</Button>
          </div>
        </div>
        <div ref={center} data-war="0.5" aria-hidden className="relative h-64 sm:h-80 lg:col-span-4 lg:h-[min(36rem,62svh)]">
          <div
            className="absolute -inset-x-1/4 inset-y-0 opacity-20 transition-[background-color] duration-1000 [mask-image:radial-gradient(closest-side,black,transparent)] dark:opacity-25"
            style={{ backgroundColor: glow[scene.mood] }}
          />
          <BattleBand className="h-full" strength={1.6} sides={1} />
        </div>
        <div data-war="0.1" className="lg:col-span-3">
          <SignInConsole scene={scene} />
        </div>
      </div>
      <BrandStrip />
    </section>
  );
}
