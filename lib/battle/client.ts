/** Loads the battle script once and keeps the shared pause setting. Browser only. */

export type BattleController = {
  play(): void;
  pause(): void;
  setStrength(value: number): void;
  setContent(width: number): void;
  destroy(): void;
};

type MountOptions = { content?: number; top?: number; strength?: number; speed?: number; host?: HTMLElement; sides?: 1 | 2 };

type BattleApi = {
  mount(options: MountOptions): BattleController;
  setColors(colors: [zero: string, one: string], dust: string): void;
  setBias(weights: [zero: number, one: number]): void;
};

declare global {
  interface Window {
    AuthwardBattle?: BattleApi;
  }
}

const SCRIPT = "/authward-battle.js";
const STORAGE_KEY = "authward:battle-paused";

let loading: Promise<BattleApi | null> | undefined;

export function loadBattle(): Promise<BattleApi | null> {
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.dataset.manual = "";
    script.onload = () => resolve(window.AuthwardBattle ?? null);
    script.onerror = () => resolve(null);
    document.head.append(script);
  });
  return loading;
}

/** Which way the current sign-in is going. The background follows it. */
export type Verdict = "allow" | "challenge" | "block";

const biases: Record<Verdict, [number, number]> = {
  allow: [1, 0.12],
  challenge: [1, 1],
  block: [0.12, 1],
};

export function showVerdict(verdict: Verdict): void {
  void loadBattle().then((battle) => battle?.setBias(biases[verdict]));
}

let paused: boolean | undefined;
const listeners = new Set<() => void>();

export function isPaused(): boolean {
  if (paused === undefined) {
    try {
      paused = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      paused = false;
    }
  }
  return paused;
}

export function setPaused(next: boolean): void {
  paused = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Private browsing can refuse storage. The choice still holds for this visit.
  }
  for (const listener of listeners) listener();
}

export function onPausedChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
