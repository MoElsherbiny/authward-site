import type { Verdict } from "@/lib/battle/client";

/**
 * The default points and limits of the riskChecks plugin
 * (packages/plugins/src/risk-checks/settings.ts in the library).
 */
export const riskSignals = [
  { id: "newDevice", label: "New device", points: 40 },
  { id: "newCountry", label: "New country", points: 20 },
  { id: "impossibleTravel", label: "Impossible travel", points: 40 },
  { id: "failures", label: "Three wrong passwords", points: 15 },
  { id: "ipReputation", label: "IP with a bad record", points: 20 },
] as const;

export type SignalId = (typeof riskSignals)[number]["id"];

type Case = { title: string; signals: readonly SignalId[] };

export const challengeAt = 30;
export const blockAt = 80;

export function scoreOf(on: ReadonlySet<SignalId>): number {
  return Math.min(100, riskSignals.reduce((sum, signal) => sum + (on.has(signal.id) ? signal.points : 0), 0));
}

export function verdictOf(score: number): Verdict {
  if (score >= blockAt) return "block";
  return score >= challengeAt ? "challenge" : "allow";
}

export const verdicts: Record<Verdict, { title: string; body: string }> = {
  allow: { title: "Let in", body: "No extra step. The session starts." },
  challenge: { title: "Ask for a code", body: "A one-time code decides it." },
  block: { title: "Blocked", body: "Stopped and written to the audit log." },
};

/** The sign-ins that the hero plays. Every one of them has the right password. */
export const cases: readonly [Case, ...Case[]] = [
  { title: "The owner, on a new phone", signals: ["newDevice"] },
  { title: "A thief, minutes later, far away", signals: ["newDevice", "newCountry", "impossibleTravel"] },
  { title: "The owner, on the usual laptop", signals: [] },
  { title: "A bot with a leaked password list", signals: ["newDevice", "newCountry", "failures", "ipReputation"] },
];
