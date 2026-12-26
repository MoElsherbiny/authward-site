"use client";

import { motion } from "motion/react";

export function RiskMeter({ score }: { score: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-subtle">
        <span>Risk score</span>
        <span>{score} / 100</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-fg/10" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label="Risk score">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-subtle to-fg"
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
