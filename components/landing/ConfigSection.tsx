import { CodeBlock } from "@/components/ui/CodeBlock";
import { Tabs } from "@/components/ui/Tabs";
import { Reveal } from "@/components/motion/Reveal";
import { clientCode, routeCode, serverCode, workerCode } from "@/lib/content/code";
import { configLabels } from "@/lib/content/landing";
import { SectionHeading } from "./SectionHeading";

const samples = [
  { label: "auth.ts", lang: "ts", code: serverCode },
  { label: "route.ts", lang: "ts", code: routeCode },
  { label: "profile.tsx", lang: "tsx", code: clientCode },
  { label: "worker.ts", lang: "ts", code: workerCode },
] as const;

export function ConfigSection() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <SectionHeading center eyebrow="Framework" title="Your whole auth setup, in one file" body="Configure sign-in, security checks and your database in code you can read and review." />
        <Reveal className="mx-auto mt-12 max-w-4xl">
          <Tabs
            className="shadow-[0_0_80px_-30px_var(--glow)]"
            tabs={samples.map((s) => ({ label: s.label, content: <CodeBlock lang={s.lang} code={s.code} bare /> }))}
          />
        </Reveal>
        <div className="mx-auto mt-8 grid max-w-4xl gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {configLabels.map((item) => (
            <div key={item.title} className="bg-ink p-6">
              <p className="text-xs uppercase tracking-wider">{item.title}</p>
              <p className="mt-2 text-pretty text-sm leading-6 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
