"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { PlaygroundEvent } from "@/lib/playground/authward";
import { describe, readingOf, type LogEntry, type Reading, type Step } from "@/lib/demo/flow";
import { Engine } from "@/lib/demo/engine";
import { showVerdict } from "@/lib/battle/client";
import { scenarios } from "@/lib/demo/scenarios";
import { ScenarioPicker } from "./ScenarioPicker";
import { FlowProgress } from "./FlowProgress";
import { EventLog } from "./EventLog";
import { SignInStep } from "./steps/SignInStep";
import { CheckingStep } from "./steps/CheckingStep";
import { CodeStep } from "./steps/CodeStep";
import { BlockedStep } from "./steps/BlockedStep";
import { SessionsStep } from "./steps/SessionsStep";

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

const blockedReasons = {
  risk: "The risk checks scored this sign-in too high, so the library stopped it and logged the attempt.",
  locked: "Too many wrong codes, so the library locked this sign-in attempt.",
};

export function SignInFlow() {
  const [scenarioId, setScenarioId] = useState(scenarios[1].id);
  const [step, setStep] = useState<Step>("sign-in");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [reading, setReading] = useState<Reading | null>(null);
  const [failures, setFailures] = useState(0);
  const [trusted, setTrusted] = useState(false);
  const [blocked, setBlocked] = useState(blockedReasons.risk);
  const [code, setCode] = useState("");
  const [run, setRun] = useState(0);
  const engine = useRef<Promise<Engine | null> | null>(null);
  const scenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0];

  const onEvent = useCallback((event: PlaygroundEvent) => {
    setLog((prev) => [describe(event), ...prev].slice(0, 12));
    const next = readingOf(event);
    if (next) setReading(next);
    if (event.type === "sign-in.failed" || event.type === "sign-in.challenge-failed") setFailures((n) => n + 1);
    if (event.type === "trusted-device.added" || (event.type === "sign-in.succeeded" && event.detail?.trustedDevice === true)) {
      setTrusted(true);
    }
  }, []);

  // A fresh instance for every run, so each case starts from the same history.
  useEffect(() => {
    let cancelled = false;
    let ready = false;
    const started = Engine.start((event) => {
      if (!cancelled && ready) onEvent(event);
    })
      .then((instance) => {
        ready = true;
        return instance;
      })
      .catch(() => null);
    engine.current = started;
    return () => {
      cancelled = true;
    };
  }, [run, onEvent]);

  // The background takes the side the library takes.
  useEffect(() => {
    showVerdict(step === "sessions" ? "allow" : step === "blocked" ? "block" : "challenge");
  }, [step]);
  useEffect(() => () => showVerdict("challenge"), []);

  function reset() {
    setStep("sign-in");
    setLog([]);
    setReading(null);
    setFailures(0);
    setTrusted(false);
    setRun((n) => n + 1);
  }

  async function submitPassword(email: string, password: string): Promise<string | null> {
    const auth = await engine.current;
    if (!auth) return "The demo is still starting. Try again in a moment.";
    const result = await auth.signIn(scenario.device, email, password);
    if (result.kind === "wrong-password") return "That email and password do not match. Use the demo details shown below the form.";
    setStep("checking");
    await pause(1200);
    if (result.kind === "blocked") setBlocked(blockedReasons.risk);
    if (result.kind === "challenge") setCode(auth.lastCode);
    setStep(result.kind === "allowed" ? "sessions" : result.kind === "challenge" ? "code" : "blocked");
    return null;
  }

  async function submitCode(value: string, trust: boolean): Promise<string | null> {
    const auth = await engine.current;
    if (!auth) return null;
    const result = await auth.verify(scenario.device, value, trust);
    if (result === "ok") setStep("sessions");
    if (result === "locked") {
      setBlocked(blockedReasons.locked);
      setStep("blocked");
    }
    return result === "wrong" ? "That code is not right. Check the inbox above and try again." : null;
  }

  async function signOut() {
    const auth = await engine.current;
    await auth?.signOut(scenario.device);
    reset();
  }

  return (
    <div className="space-y-10">
      <ScenarioPicker active={scenarioId} disabled={step !== "sign-in"} onPick={setScenarioId} />
      <div className="grid lg:grid-cols-[1.2fr_1fr] lg:items-stretch">
        <div className="relative rounded-t-xl border border-line bg-panel p-5 max-lg:border-b-0 lg:rounded-e-none lg:rounded-s-xl sm:p-8 lg:min-h-[36rem] lg:border-e-0">
          <FlowProgress step={step} />
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }} className="mt-12">
              {step === "sign-in" ? <SignInStep key={run} onSubmit={submitPassword} /> : null}
              {step === "checking" ? <CheckingStep scenario={scenario} /> : null}
              {step === "code" ? <CodeStep code={code} onSubmit={submitCode} /> : null}
              {step === "blocked" ? <BlockedStep reason={blocked} onRestart={reset} /> : null}
              {step === "sessions" && engine.current ? <SessionsStep engine={engine.current} device={scenario.device} trusted={trusted} onSignOut={signOut} /> : null}
            </motion.div>
          </AnimatePresence>
        </div>
        <EventLog scenario={scenario} reading={reading} failures={failures} entries={log} />
      </div>
    </div>
  );
}
