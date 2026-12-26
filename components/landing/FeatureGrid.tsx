import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { PlusCorners } from "@/components/ui/PlusCorners";
import { features, type MockupKey } from "@/lib/content/features";
import { DevicesMockup, FrameworksMockup, OtpMockup, PasswordMockup, TravelMockup } from "./mockups/AuthMockups";
import { AuditMockup, PluginsMockup, SessionsMockup, StatusMockup } from "./mockups/AppMockups";
import { SectionHeading } from "./SectionHeading";

const mockups: Record<MockupKey, () => React.ReactNode> = {
  frameworks: FrameworksMockup,
  password: PasswordMockup,
  otp: OtpMockup,
  devices: DevicesMockup,
  travel: TravelMockup,
  sessions: SessionsMockup,
  plugins: PluginsMockup,
  status: StatusMockup,
  audit: AuditMockup,
};

export function FeatureGrid() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <SectionHeading
          eyebrow="Features"
          title="Everything sign-in needs, and the checks around it"
          body="The parts that usually take weeks to get right, built into the core."
        />
        {/* 1px gaps on a line-colored grid draw the dividers. Each cell keeps a solid
            background, so the grid never shows grey blocks while cards fade in. */}
        <div className="relative mt-12">
          <PlusCorners />
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => {
              const Mockup = mockups[feature.mockup];
              const last = i === features.length - 1;
              return (
                <li key={feature.title} className={`bg-ink ${last ? "sm:col-span-2 lg:col-span-1" : ""}`}>
                  <Reveal className="h-full">
                    <SpotlightCard className="h-full">
                      <Link href={feature.href} className="flex h-full flex-col p-6 sm:p-8">
                        <span className="text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="mt-4 font-medium">{feature.title}</h3>
                        <p className="mt-2 max-w-[48ch] text-pretty text-sm leading-6 text-muted">{feature.body}</p>
                        <div className="dot-bg mt-6 flex min-h-36 flex-1 items-center justify-center rounded-lg border border-line bg-panel p-4">
                          <Mockup />
                        </div>
                      </Link>
                    </SpotlightCard>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
