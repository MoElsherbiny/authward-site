import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { HeroMark } from "./HeroMark";
import { InstallCommand } from "./InstallCommand";
import { site } from "@/lib/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="grid-bg absolute inset-0" />
      <div aria-hidden className="absolute -top-48 left-1/2 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-fg/[0.06] blur-3xl" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pb-16 pt-16 text-center sm:pb-24 sm:pt-24">
        <Reveal load><HeroMark /></Reveal>
        <Reveal load delay={0.05}>
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-line bg-fg/[0.03] px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-fg" />
            Open source · TypeScript · runs on any runtime
          </p>
        </Reveal>
        <Reveal load delay={0.1}>
          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl sm:leading-[1.05]">
            Auth that checks{" "}
            <span className="text-shine animate-shimmer">who is signing in</span>
            , not only their password.
          </h1>
        </Reveal>
        <Reveal load delay={0.15}>
          <p className="mx-auto mt-6 max-w-[60ch] text-pretty text-base leading-7 text-muted sm:text-lg sm:leading-8">
            {site.tagline} Risk-based two-step login, trusted devices and sessions in the database you already use.
          </p>
        </Reveal>
        <Reveal load delay={0.2} className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/docs/installation">Get started</Button>
          <Button href="/demo" variant="ghost">Try the demo</Button>
        </Reveal>
        <Reveal load delay={0.25} className="mt-8 w-full max-w-md">
          <InstallCommand />
        </Reveal>
        <Reveal load delay={0.3}>
          <p className="mt-6 flex items-center gap-4 text-xs text-subtle">
            <Link href="/docs" className="hover:text-fg">Docs</Link>
            <span aria-hidden>/</span>
            <Link href="/demo" className="hover:text-fg">Demo</Link>
            <span aria-hidden>/</span>
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-fg">GitHub</a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
