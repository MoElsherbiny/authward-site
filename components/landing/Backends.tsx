import { Reveal } from "@/components/motion/Reveal";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { backends } from "@/lib/content/landing";
import { routeCode } from "@/lib/content/code";
import { SectionHeading } from "./SectionHeading";

export function Backends() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:items-end lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Adapters"
            title="Not tied to one backend"
            body="The core never imports a database or a framework. Pick an adapter for your data and an integration for your runtime, and swap either later."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {backends.map((backend, index) => (
              <Reveal
                as="li"
                key={backend.name}
               
                className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-line bg-gradient-to-b from-fg/[0.04] to-transparent px-4 py-3 transition-colors hover:border-fg/25"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{backend.name}</p>
                  <p className="mt-1 text-xs text-subtle">{backend.kind}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
        <Reveal>
          <CodeBlock lang="ts" filename="app/api/auth/[...all]/route.ts" code={routeCode} className="shadow-[0_0_80px_-30px_var(--glow)]" />
          <p className="mt-4 max-w-[60ch] text-pretty text-sm leading-6 text-muted">
            One route handler serves every auth endpoint. On Cloudflare Workers, pass the same handler to Hono.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
