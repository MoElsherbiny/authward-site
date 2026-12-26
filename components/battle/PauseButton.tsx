"use client";

import { setPaused } from "@/lib/battle/client";
import { iconButton } from "@/components/ui/buttonStyles";
import { usePaused } from "./useBattle";

/** Stops or restarts everything that moves on the site. The choice is remembered. */
export function PauseButton() {
  const paused = usePaused();
  const label = paused ? "Play motion" : "Pause motion";
  return (
    <button type="button" onClick={() => setPaused(!paused)} aria-label={label} title={label} className={`${iconButton} motion-reduce:hidden`}>
      <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-current">
        <path d={paused ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
      </svg>
    </button>
  );
}
