import Link from "next/link";
import type { Scene } from "@/components/war/useDirector";
import { blockAt, challengeAt, riskSignals, verdictOf, verdicts } from "@/lib/content/risk";
import { Bit } from "./Bit";

const tone = { allow: "text-zero", challenge: "text-fg", block: "text-one" } as const;
const fill = { allow: "bg-zero", challenge: "bg-fg", block: "bg-one" } as const;

/** Shows how the library judges each sign-in. It plays by itself, so screen readers get one summary instead. */
export function SignInConsole({ scene: { title, on, score, done } }: { scene: Scene }) {
  const verdict = verdictOf(score);
  return (
    <div>
      <p className="sr-only">
        Every sign-in here has the right password. A known device is let in. A new device adds 40 points and is asked for a code. A sign-in from an impossible distance passes 80 points and is blocked.
      </p>
      <div aria-hidden>
        <p className="text-[15px] text-subtle">Right password, used by</p>
        <p key={title} className="scene-in mt-0.5 text-lg font-semibold">{title}</p>
        <ul className="mt-4">
          {riskSignals.map((signal) => {
            const lit = on.has(signal.id);
            return (
              <li key={signal.id} className="flex min-h-10 items-center gap-3 font-semibold">
                <Bit on={lit} className="text-xl" />
                <span className={`transition-colors duration-300 ${lit ? "text-fg" : "text-subtle"}`}>{signal.label}</span>
                <span className={`ms-auto font-mono text-[13px] tabular-nums transition-colors duration-300 ${lit ? "text-one" : "font-normal text-subtle"}`}>+{signal.points}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 border-t border-line pt-5">
          <div className="flex items-baseline justify-between gap-4">
            <p key={done ? verdict : "checking"} className={`scene-in heading text-[1.75rem] ${done ? tone[verdict] : "text-subtle"}`}>{done ? verdicts[verdict].title : "Checking"}</p>
            <p className="heading text-[1.75rem] tabular-nums">{score}</p>
          </div>
          <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-raised">
            <div className={`h-full origin-left transition-[transform,background-color] duration-500 ease-arrive ${fill[verdict]}`} style={{ transform: `scaleX(${score / 100})` }} />
          </div>
          <div className="relative mt-1.5 h-5 text-[13px] text-subtle">
            <span className="absolute" style={{ insetInlineStart: `${challengeAt}%` }}>{challengeAt} asks</span>
            <span className="absolute" style={{ insetInlineStart: `${blockAt}%` }}>{blockAt} blocks</span>
          </div>
        </div>
      </div>
      <Link href="/docs/concepts/risk-and-trust" className="mt-2 inline-flex min-h-9 items-center text-[15px] text-muted transition-colors hover:text-fg">How scoring works →</Link>
    </div>
  );
}
