import { Reveal } from "@/components/motion/Reveal";
import { flowSteps } from "@/lib/content/landing";
import { SectionHeading } from "./SectionHeading";

export function HowItWorks() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <SectionHeading eyebrow="How it works" title="Four steps on every sign-in" body="The extra checks run on the server in a few milliseconds. People with a known device never see them." />
        {/* The joining line is a pseudo-element, so the list holds only list items. */}
        <ol className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:before:absolute lg:before:inset-x-0 lg:before:top-5 lg:before:h-px lg:before:bg-gradient-to-r lg:before:from-transparent lg:before:via-fg/15 lg:before:to-transparent">
          {flowSteps.map((step, i) => (
            <Reveal as="li" key={step.title} className="relative">
              <span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-ink text-sm shadow-[0_0_20px_-6px_var(--glow)]">
                {i + 1}
              </span>
              <h3 className="mt-4 font-medium">{step.title}</h3>
              <p className="mt-2 max-w-[40ch] text-pretty text-sm leading-6 text-muted">{step.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
