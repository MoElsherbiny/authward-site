"use client";

import { AnimatePresence, motion } from "motion/react";
import { RiskMeter } from "./RiskMeter";
import type { LogEntry, Reading } from "@/lib/demo/flow";
import { placeOf } from "@/lib/demo/engine";
import type { Scenario } from "@/lib/demo/scenarios";

const dot: Record<LogEntry["tone"], string> = {
  ok: "bg-emerald-500",
  warn: "bg-amber-500",
  bad: "bg-red-500",
  info: "bg-sky-500",
};

type Props = { scenario: Scenario; reading: Reading | null; failures: number; entries: LogEntry[] };

export function EventLog({ scenario, reading, failures, entries }: Props) {
  const device = reading ? (reading.newDevice ? "First time seen" : "Seen before") : "Not checked yet";
  return (
    <aside aria-label="What the server sees" className="rounded-xl border border-line bg-ink p-6">
      <p className="text-xs uppercase tracking-wider text-subtle">What the server sees</p>
      <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
        <div><dt className="text-[11px] text-subtle">Device</dt><dd className="mt-1">{device}</dd></div>
        <div><dt className="text-[11px] text-subtle">Location</dt><dd className="mt-1">{placeOf(scenario.device.ip)}</dd></div>
        <div><dt className="text-[11px] text-subtle">Failed tries</dt><dd className="mt-1">{failures}</dd></div>
      </dl>
      <div className="mt-6">
        <RiskMeter score={reading?.score ?? 0} />
      </div>
      <p className="mt-6 text-[11px] uppercase tracking-wider text-subtle">Events from the library</p>
      <ul className="mt-3 space-y-2 font-mono text-xs" aria-live="polite">
        {entries.length === 0 ? <li className="text-subtle">Waiting for a sign-in…</li> : null}
        <AnimatePresence initial={false}>
          {entries.map((e) => (
            <motion.li key={e.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
              <span className="text-subtle">{e.time}</span>
              <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot[e.tone]}`} />
              <span>
                {e.event} <span className="text-subtle">{e.detail}</span>
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </aside>
  );
}
