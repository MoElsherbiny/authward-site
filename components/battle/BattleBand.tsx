"use client";

import { useRef } from "react";
import { useBattle } from "./useBattle";

type Props = { className?: string; strength?: number; sides?: 1 | 2 };

/** The battle across a full-width strip, for phones and for the end of a page. */
export function BattleBand({ className = "", strength = 1.2, sides }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useBattle({ content: 0, strength, host, ...(sides ? { sides } : {}) });
  return <div ref={host} aria-hidden className={`relative overflow-hidden ${className}`} />;
}
