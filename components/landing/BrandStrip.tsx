"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { usePaused } from "@/components/battle/useBattle";
import { brandRows, type Brand } from "@/lib/content/brands";

/** Copies per row. Three of them cover even an ultra-wide screen while the fourth scrolls in. */
const COPIES = [0, 1, 2, 3];

function Card({ brand, clone }: { brand: Brand; clone: boolean }) {
  const tint = !brand.color ? "" : brand.darkOnly ? "dark:text-(--brand)" : "text-(--brand)";
  return (
    <Link
      href={brand.href}
      prefetch={false}
      tabIndex={clone ? -1 : undefined}
      className="flex h-16 items-center gap-3 whitespace-nowrap rounded-xl border border-line bg-panel px-5 font-semibold transition-colors hover:border-fg/40 hover:bg-raised focus-visible:outline-offset-[-2px]"
    >
      <svg aria-hidden className={`h-6 w-6 shrink-0 fill-current ${tint}`} style={brand.color ? ({ "--brand": brand.color } as CSSProperties) : undefined}>
        <use href={`/brands.svg#${brand.icon}`} />
      </svg>
      {brand.name}
    </Link>
  );
}

/**
 * Two full-width rows of cards that move in opposite directions.
 * Scrolling up the page turns both rows around, and scrolling down turns them back.
 * They stop under the pointer, on focus, and with the pause button in the footer.
 */
export function BrandStrip() {
  const root = useRef<HTMLElement>(null);
  const paused = usePaused();

  useEffect(() => {
    const animations = [...(root.current?.querySelectorAll(".marquee") ?? [])].flatMap((track) => track.getAnimations());
    // An endless animation still stops when played back past its start, so begin far into it.
    for (const animation of animations) animation.currentTime = Number(animation.currentTime ?? 0) + 6e7;

    let rate = 1;
    let goal = 1;
    let frame = 0;
    let last = window.scrollY;
    function turn() {
      rate += (goal - rate) * 0.09;
      if (Math.abs(goal - rate) < 0.01) rate = goal;
      for (const animation of animations) animation.playbackRate = rate;
      frame = rate === goal ? 0 : requestAnimationFrame(turn);
    }
    function onScroll() {
      const moved = window.scrollY - last;
      if (Math.abs(moved) < 4) return;
      last = window.scrollY;
      goal = moved > 0 ? 1 : -1;
      if (goal !== rate && !frame) frame = requestAnimationFrame(turn);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav ref={root} aria-label="Works with" className="relative space-y-3 pb-10">
      {brandRows.map((row, i) => (
        <div
          key={row[0]?.name}
          className="marquee-row overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)] motion-reduce:overflow-x-auto"
          // Focusing a card can scroll it into view inside the row. Undo that when focus leaves.
          onBlur={(event) => { event.currentTarget.scrollLeft = 0; }}
        >
          <div className="marquee flex w-max" style={{ animationDirection: i % 2 ? "reverse" : "normal", animationPlayState: paused ? "paused" : undefined }}>
            {COPIES.map((copy) => (
              <ul key={copy} aria-hidden={copy > 0 || undefined} className={`flex shrink-0 ${copy > 0 ? "motion-reduce:hidden" : ""}`}>
                {row.map((brand) => <li key={brand.name} className="pe-3"><Card brand={brand} clone={copy > 0} /></li>)}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
