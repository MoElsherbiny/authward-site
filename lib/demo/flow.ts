import type { PlaygroundEvent } from "@/lib/playground/authward";

export type Step = "sign-in" | "checking" | "code" | "blocked" | "sessions";

export type LogEntry = { id: number; time: string; event: string; detail: string; tone: "ok" | "warn" | "bad" | "info" };

/** What the risk checks saw on the last sign-in, read from the library's own events. */
export type Reading = { score: number; newDevice: boolean; country: string };

export const demoUser = { name: "Nour", email: "nour@example.com", password: "correct-horse-battery" };

let counter = 0;

export function logEntry(event: string, detail: string, tone: LogEntry["tone"]): LogEntry {
  const now = new Date();
  const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  counter += 1;
  return { id: counter, time, event, detail, tone };
}

const tones: Record<string, LogEntry["tone"]> = {
  "sign-in.succeeded": "ok",
  "trusted-device.added": "ok",
  "sign-in.challenged": "warn",
  "sign-in.blocked": "bad",
  "sign-in.failed": "bad",
  "sign-in.challenge-failed": "bad",
};

function number(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

/** A line for the audit log: the event's real name and the part of its detail worth reading. */
export function describe(event: PlaygroundEvent): LogEntry {
  const detail = event.detail ?? {};
  const score = number(detail.riskScore);
  const parts: string[] = [];
  if (score !== undefined) parts.push(`score ${score}`);
  if (typeof detail.country === "string") parts.push(detail.country);
  if (typeof detail.challengePassed === "string") parts.push(`passed ${detail.challengePassed}`);
  if (detail.trustDevice === true || detail.trustedDevice === true) parts.push("device trusted");
  return logEntry(event.type, parts.join(", "), tones[event.type] ?? "info");
}

/** The risk reading carried by a sign-in event, if it has one. */
export function readingOf(event: PlaygroundEvent): Reading | null {
  const detail = event.detail ?? {};
  const score = number(detail.riskScore);
  if (score === undefined) return null;
  const signals = (detail.riskSignals ?? {}) as Record<string, unknown>;
  return {
    score,
    newDevice: (number(signals.newDevice) ?? 0) > 0,
    country: typeof detail.country === "string" ? detail.country : "Unknown",
  };
}
