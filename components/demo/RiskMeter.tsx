"use client";

import { motion } from "motion/react";
import { blockAt, challengeAt, verdictOf } from "@/lib/content/risk";

const fill = { allow: "bg-zero", challenge: "bg-fg", block: "bg-one" } as const;

export function RiskMeter({ score }: { score: number }) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-4 text-[13px] text-subtle">
        Risk score
        <span className="heading text-5xl tabular-nums text-fg">{score}</span>
      </p>
      <div className="relative mt-3 h-2 bg-raised" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label="Risk score">
        <motion.div
          className={`h-full origin-left ${fill[verdictOf(score)]}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: score / 100 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
        <span aria-hidden className="absolute -bottom-1 -top-1 w-0.5 bg-fg" style={{ left: `${challengeAt}%` }} />
        <span aria-hidden className="absolute -bottom-1 -top-1 w-0.5 bg-fg" style={{ left: `${blockAt}%` }} />
      </div>
      <p className="relative mt-2 h-5 text-[13px] text-subtle">
        <span className="absolute" style={{ insetInlineStart: `${challengeAt}%` }}>{challengeAt} asks</span>
        <span className="absolute" style={{ insetInlineStart: `${blockAt}%` }}>{blockAt} blocks</span>
      </p>
    </div>
  );
}
