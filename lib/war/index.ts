import { createWorld, step } from "./battle";
import { createPainter } from "./paint";
import type { Layout, Palette, World } from "./types";

export type { Layout, Palette } from "./types";

export type War = {
  setLayout(layout: Layout): void;
  setPalette(palette: Palette): void;
  /** Neither side gains. */
  hold(): void;
  /** The ones push forward. `force` runs from 0 to 1. */
  assault(force: number): void;
  /** The zeros sweep the field and the assault is over. */
  win(): void;
  play(): void;
  pause(): void;
  destroy(): void;
};

const STEP = 1 / 60;

/** Runs the war on one canvas. The page directs it: when the ones push, and when the zeros win. */
export function createWar(canvas: HTMLCanvasElement, layout: Layout, palette: Palette): War {
  const ctx = canvas.getContext("2d");
  const scale = Math.min(1.75, window.devicePixelRatio || 1);
  let world: World = createWorld(layout);
  let paint: ((world: World) => void) | null = null;
  let colors = palette;
  let frame = 0;
  let last = 0;
  let owed = 0;

  function advance(seconds: number): void {
    for (let t = 0; t < seconds; t += STEP) {
      step(world, STEP);
    }
  }

  function fit(): void {
    canvas.width = Math.round(world.layout.width * scale);
    canvas.height = Math.round(world.layout.height * scale);
    paint = ctx ? createPainter(ctx, colors, scale) : null;
    paint?.(world);
  }

  function tick(now: number): void {
    owed += Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    const steps = Math.floor(owed / STEP);
    if (steps > 0) {
      owed -= steps * STEP;
      advance((steps - 0.5) * STEP);
      paint?.(world);
    }
    frame = requestAnimationFrame(tick);
  }

  // Start in the middle of the fight, not on an empty field.
  advance(4);
  fit();

  return {
    setLayout(next) {
      const { goal, odds } = world;
      world = createWorld(next);
      Object.assign(world, { goal, odds });
      advance(4);
      fit();
    },
    setPalette(next) {
      colors = next;
      fit();
    },
    hold() { Object.assign(world, { goal: 0.56, odds: 0.55 }); },
    assault(force) { Object.assign(world, { goal: 0.5 - force * 0.2, odds: 0.45 - force * 0.2 }); },
    win() { Object.assign(world, { goal: 0.92, odds: 0.95, truce: 2.6, sweep: world.front * world.layout.width - 60 }); },
    play() {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
