import { CodeBlock } from "@/components/ui/CodeBlock";
import { Tabs } from "@/components/ui/Tabs";
import { clientCode, routeCode, serverCode, workerCode } from "@/lib/content/code";
import { configLabels } from "@/lib/content/landing";

const samples = [
  { label: "auth.ts", lang: "ts", code: serverCode },
  { label: "route.ts", lang: "ts", code: routeCode },
  { label: "profile.tsx", lang: "tsx", code: clientCode },
  { label: "worker.ts", lang: "ts", code: workerCode },
] as const;

export function ConfigSection() {
  return (
    <section className="bg-panel">
      <div className="shell grid gap-x-8 gap-y-12 py-24 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <h2 className="pixel text-title">Your whole auth setup, in one file</h2>
          <dl className="mt-10">
            {configLabels.map((item) => (
              <div key={item.title} className="border-t border-line py-4">
                <dt className="font-semibold">{item.title}</dt>
                <dd className="mt-1 text-pretty text-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Tabs
          className="min-w-0 self-start bg-ink! lg:col-span-8 lg:min-h-[38rem]"
          tabs={samples.map((s) => ({ label: s.label, content: <CodeBlock lang={s.lang} code={s.code} bare /> }))}
        />
      </div>
    </section>
  );
}
