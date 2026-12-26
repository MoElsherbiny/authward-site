import type { Metadata } from "next";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Callout } from "@/components/ui/Callout";
import { SignInFlow } from "@/components/demo/SignInFlow";

export const metadata: Metadata = { title: "Demo", description: "Run Authward in your browser and watch a risk-based sign-in, step by step." };

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <SectionHeading as="h1" eyebrow="Demo" title="Walk through a sign-in" body="Pick a case, sign in, and watch what the server decides at each step." />
      <div className="mt-8 max-w-2xl">
        <Callout tone="note">
          This page runs the real library in your browser: the memory adapter with the twoFactor, trustedDevices and riskChecks plugins. Every score, code, cookie and event comes from Authward itself, and nothing leaves the page. Each case starts from the same history: the account signed up and signed in once from a laptop in Cairo.
        </Callout>
      </div>
      <div className="mt-12">
        <SignInFlow />
      </div>
    </div>
  );
}
