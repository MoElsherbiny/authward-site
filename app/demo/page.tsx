import type { Metadata } from "next";
import { BattleBand } from "@/components/battle/BattleBand";
import { SignInFlow } from "@/components/demo/SignInFlow";

export const metadata: Metadata = { title: "Demo", description: "Run Authward in your browser and watch a risk-based sign-in, step by step." };

export default function DemoPage() {
  return (
    <>
      <BattleBand className="h-40 min-[1208px]:hidden" />
      <div className="clear-shell pb-24 pt-6 min-[1208px]:pt-14">
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h1 className="heading text-display">Walk through a <span className="whitespace-nowrap">sign-in</span></h1>
            <p className="mt-5 text-lead leading-normal text-muted">Pick a case, sign in, and watch what the server decides at each step.</p>
          </div>
          <p className="text-pretty text-[15px] leading-7 text-muted lg:col-span-5">
            This page runs the real library in your browser: the memory adapter with the twoFactor, trustedDevices and riskChecks plugins. Every score, code, cookie and event comes from Authward itself, and nothing leaves the page. Each case starts from the same history: the account signed up and signed in once from a laptop in Cairo.
          </p>
        </div>
        <div className="mt-14">
          <SignInFlow />
        </div>
      </div>
    </>
  );
}
