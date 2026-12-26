"use client";

import { useEffect, useState } from "react";
import { showVerdict } from "@/lib/battle/client";
import { cases, scoreOf, verdictOf, type SignalId } from "@/lib/content/risk";
import type { War } from "@/lib/war";

/** One beat per signal, one to settle, then the answer stays on screen. */
const beat = { signal: 850, settle: 700, hold: { allow: 3000, challenge: 4200, block: 4600 } } as const;

type Moment = { index: number; step: number };

/** `attack` while a bad sign-in builds up, `won` once it is blocked. */
export type Mood = "calm" | "even" | "attack" | "won";

export type Scene = { title: string; on: ReadonlySet<SignalId>; score: number; done: boolean; mood: Mood };

/**
 * Plays the sign-in cases one after another and directs the war to match:
 * each signal pushes the ones forward, and a blocked sign-in is a win for the zeros.
 */
export function useDirector(war: War | null, running: boolean): Scene {
  // The first case is shown finished, so the page makes sense before any script runs.
  const [now, setNow] = useState<Moment>({ index: 0, step: cases[0].signals.length + 1 });
  const current = cases[now.index] ?? cases[0];
  const verdict = verdictOf(scoreOf(new Set(current.signals)));
  const last = current.signals.length + 1;

  useEffect(() => {
    if (!running) return;
    const wait = now.step === last ? beat.hold[verdict] : now.step === last - 1 ? beat.settle : beat.signal;
    const timer = setTimeout(() => {
      setNow(({ index, step }) => (step < last ? { index, step: step + 1 } : { index: (index + 1) % cases.length, step: 0 }));
    }, wait);
    return () => clearTimeout(timer);
  }, [now, running, last, verdict]);

  const attack = verdict === "block";
  const done = now.step === last;
  // The foreground battle and the war behind it always tell the same story.
  const mood: Mood = attack ? (done ? "won" : "attack") : verdict === "challenge" ? "even" : "calm";
  useEffect(() => showVerdict(mood === "attack" ? "block" : mood === "even" ? "challenge" : "allow"), [mood]);
  useEffect(() => {
    if (!war) return;
    if (!attack) war.hold();
    else if (done) war.win();
    else war.assault(Math.min(1, now.step / current.signals.length));
  }, [war, attack, done, now, current]);

  const on = new Set(current.signals.slice(0, now.step));
  return { title: current.title, on, score: scoreOf(on), done, mood };
}
