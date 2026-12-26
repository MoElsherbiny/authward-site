"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useTheme } from "next-themes";
import type { Layout, Palette, War } from "@/lib/war";

const palettes: Record<"dark" | "light", Palette> = {
  dark: { zero: "#63aaff", one: "#ff5a5d", glow: true },
  light: { zero: "#0f5fc2", one: "#d3222b", glow: false },
};

type Props = {
  /** The element that holds the foreground battle. */
  /** The part of the section the war may use. */
  stage: RefObject<HTMLElement | null>;
  center: RefObject<HTMLElement | null>;
  running: boolean;
  onReady: (war: War | null) => void;
};

/** Wide screens give the war the whole stage, edge to edge. Narrow ones keep it behind the foreground battle. */
function measure(section: HTMLElement, center: HTMLElement): { top: number; layout: Layout } {
  const box = section.getBoundingClientRect();
  const outer = { left: 0, top: box.top, width: document.documentElement.clientWidth, height: box.height };
  const inner = center.getBoundingClientRect();
  const wide = window.matchMedia("(min-width: 64rem)").matches;
  const top = wide ? 0 : inner.top - outer.top - 40;
  const quiet = wide
    ? [...section.querySelectorAll<HTMLElement>("[data-war]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - outer.left, y: r.top - outer.top, w: r.width, h: r.height, level: Number(el.dataset.war) };
      })
    : [];
  return {
    top,
    layout: {
      width: Math.round(outer.width),
      height: Math.round(wide ? outer.height : inner.height + 80),
      quiet,
    },
  };
}

/** The war behind the hero, under its foreground battle. The engine loads after the page is readable. */
export function WarField({ stage, center, running, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const war = useRef<War | null>(null);
  const { resolvedTheme } = useTheme();
  const palette = palettes[resolvedTheme === "light" ? "light" : "dark"];
  const latest = useRef({ running, palette });

  useEffect(() => {
    latest.current = { running, palette };
    war.current?.setPalette(palette);
    if (running) war.current?.play();
    else war.current?.pause();
  }, [running, palette]);

  useEffect(() => {
    const el = canvas.current;
    const section = stage.current;
    const middle = center.current;
    if (!el || !section || !middle) return;
    let gone = false;
    let size = "";
    const place = (): Layout => {
      const { top, layout } = measure(section, middle);
      el.style.top = `${top}px`;
      el.style.width = `${layout.width}px`;
      el.style.height = `${layout.height}px`;
      return layout;
    };
    const observer = new ResizeObserver(() => {
      const next = `${window.innerWidth}x${section.clientHeight}`;
      if (next === size || !war.current) return;
      size = next;
      war.current.setLayout(place());
    });
    void import("@/lib/war").then(({ createWar }) => {
      if (gone) return;
      size = `${window.innerWidth}x${section.clientHeight}`;
      war.current = createWar(el, place(), latest.current.palette);
      if (latest.current.running) war.current.play();
      el.style.opacity = "0.85";
      onReady(war.current);
      observer.observe(section);
    });
    return () => {
      gone = true;
      observer.disconnect();
      war.current?.destroy();
      war.current = null;
      onReady(null);
    };
  }, [stage, center, onReady]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute left-0 opacity-0 transition-opacity duration-1000 [mask-image:linear-gradient(transparent,black_9%,black_88%,transparent)]" />;
}
