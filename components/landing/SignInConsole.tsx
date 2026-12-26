"use client";

import { useEffect, useState } from "react";
import { showVerdict } from "@/lib/battle/client";
import { blockAt, challengeAt, riskSignals, scoreOf, verdictOf, verdicts, type SignalId } from "@/lib/content/risk";
import { Bit } from "./Bit";

const tone = { allow: "text-zero", challenge: "text-fg", block: "text-one" } as const;
const fill = { allow: "bg-zero", challenge: "bg-fg", block: "bg-one" } as const;

/** Five risk signals as switches. The score, the answer and the background follow them. */
export function SignInConsole() {
  const [on, setOn] = useState<ReadonlySet<SignalId>>(() => new Set<SignalId>(["newDevice"]));
  const score = scoreOf(on);
  const verdict = verdictOf(score);

  useEffect(() => {
    showVerdict(verdict);
  }, [verdict]);
  useEffect(() => () => showVerdict("challenge"), []);

  function toggle(id: SignalId) {
    setOn((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  return (
    <div className="border border-line bg-panel">
      <p className="px-5 pt-4 font-medium sm:px-6">The password is right. What else is true?</p>
      <ul className="mt-3">
        {riskSignals.map((signal) => (
          <li key={signal.id} className="border-t border-line">
            <button
              type="button"
              role="switch"
              aria-checked={on.has(signal.id)}
              onClick={() => toggle(signal.id)}
              className="flex min-h-11 w-full items-center gap-4 px-5 text-start transition-colors hover:bg-raised focus-visible:outline-offset-[-2px] sm:px-6"
            >
              <Bit on={on.has(signal.id)} className="text-[1.75rem]" />
              <span className={on.has(signal.id) ? "text-fg" : "text-muted"}>{signal.label}</span>
              <span className="ms-auto font-mono text-sm tabular-nums text-subtle">+{signal.points}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="border-t border-line px-5 pb-5 pt-5 sm:px-6">
        <div className="relative h-3 bg-raised" aria-hidden>
          <div className={`h-full origin-left transition-transform duration-300 ease-arrive ${fill[verdict]}`} style={{ transform: `scaleX(${score / 100})` }} />
          <span className="absolute -bottom-1 -top-1 w-0.5 bg-fg" style={{ left: `${challengeAt}%` }} />
          <span className="absolute -bottom-1 -top-1 w-0.5 bg-fg" style={{ left: `${blockAt}%` }} />
        </div>
        <div className="relative mt-2 h-5 text-[13px] text-subtle" aria-hidden>
          <span>0 lets in</span>
          <span className="absolute" style={{ insetInlineStart: `${challengeAt}%` }}>{challengeAt} asks</span>
          <span className="absolute" style={{ insetInlineStart: `${blockAt}%` }}>{blockAt} blocks</span>
        </div>
        <div role="status" className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className={`pixel text-[2rem] sm:text-[2.5rem] ${tone[verdict]}`}>{verdicts[verdict].title}</p>
            <p className="mt-2 text-[15px] text-muted">{verdicts[verdict].body}</p>
          </div>
          <p className="pixel text-[2rem] tabular-nums sm:text-[2.5rem]">
            <span className="sr-only">Risk score </span>{score}
          </p>
        </div>
      </div>
    </div>
  );
}
