import { CodeBlock } from "@/components/ui/CodeBlock";
import { Tabs } from "@/components/ui/Tabs";
import { clientCode, routeCode, serverCode, workerCode } from "@/lib/content/code";
import { showcaseLinks } from "@/lib/content/landing";
import { Showcase } from "./Showcase";

const samples = [
  { label: "auth.ts", lang: "ts", code: serverCode },
  { label: "route.ts", lang: "ts", code: routeCode },
  { label: "profile.tsx", lang: "tsx", code: clientCode },
  { label: "worker.ts", lang: "ts", code: workerCode },
] as const;

export function ConfigSection() {
  return (
    <Showcase flip title="Your whole auth setup, in one file" lead="One createAuth call holds every setting." rest="Types follow your plugins, and it runs wherever Web APIs do." links={showcaseLinks.setup}>
      <Tabs className="rounded-xl! bg-ink! lg:min-h-[31rem]" tabs={samples.map((s) => ({ label: s.label, content: <CodeBlock lang={s.lang} code={s.code} bare /> }))} />
    </Showcase>
  );
}
