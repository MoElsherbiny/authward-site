"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { isPaused, loadBattle, onPausedChange, type BattleController } from "@/lib/battle/client";

type Options = { content: number; strength: number; top?: number; sides?: 1 | 2; host?: RefObject<HTMLElement | null> };

export function usePaused(): boolean {
  return useSyncExternalStore(onPausedChange, isPaused, () => false);
}

/** Mounts one battle field and keeps it in step with its options and the pause setting. */
export function useBattle({ content, strength, top = 64, sides = 2, host }: Options): void {
  const paused = usePaused();
  const [controller, setController] = useState<BattleController | null>(null);
  const initial = useRef({ content, strength, top, sides });

  useEffect(() => {
    let mounted: BattleController | undefined;
    let cancelled = false;
    void loadBattle().then((battle) => {
      if (cancelled || !battle) return;
      const element = host?.current;
      if (host && !element) return;
      mounted = battle.mount({ ...initial.current, speed: 0.85, ...(element ? { host: element } : {}) });
      setController(mounted);
    });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
  }, [host]);

  useEffect(() => {
    controller?.setContent(content);
    controller?.setStrength(strength);
  }, [controller, content, strength]);

  useEffect(() => {
    if (paused) controller?.pause();
    else controller?.play();
  }, [controller, paused]);
}
