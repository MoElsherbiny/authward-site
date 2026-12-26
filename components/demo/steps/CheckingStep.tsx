"use client";

import { motion } from "motion/react";
import type { Scenario } from "@/lib/demo/scenarios";
import { placeOf } from "@/lib/demo/engine";

const checks = ["Device fingerprint", "Location from request headers", "Travel speed since last sign-in", "Recent failed attempts"];

export function CheckingStep({ scenario }: { scenario: Scenario }) {
  return (
    <div className="mx-auto max-w-sm" role="status">
      <h2 className="heading text-3xl sm:text-4xl">Checking this sign-in</h2>
      <p className="mt-3 text-muted">{scenario.device.ua} in {placeOf(scenario.device.ip)}</p>
      <ul className="mt-6 space-y-3">
        {checks.map((check, i) => (
          <motion.li
            key={check}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.25 }}
            className="flex items-center gap-3 text-sm"
          >
            <motion.span
              className="h-2 w-2 bg-zero"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
            />
            {check}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
