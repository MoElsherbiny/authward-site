import { Button } from "@/components/ui/Button";
import { PlusCorners } from "@/components/ui/PlusCorners";
import { HeroMark } from "./HeroMark";

export function CallToAction() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 bottom-0 mx-auto h-64 max-w-3xl rounded-full bg-fg/[0.06] blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <div className="relative flex flex-col items-center border border-line px-6 py-16 text-center sm:py-24">
          <PlusCorners />
          <HeroMark />
          <h2 className="mt-8 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Own your sign-in</h2>
          <p className="mt-4 max-w-[48ch] text-balance leading-7 text-muted">Keep users in your own database, with security checks that adapt to each sign-in.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/docs/installation">Get started</Button>
            <Button href="/docs" variant="ghost">Read the docs</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
