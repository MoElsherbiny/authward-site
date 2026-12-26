import { BattleBand } from "@/components/battle/BattleBand";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col bg-ink">
      <BattleBand className="min-h-56 flex-1" strength={1.4} />
      <div className="shell grid gap-x-8 gap-y-8 pb-14 pt-6 lg:grid-cols-12 lg:items-end">
        <p aria-hidden className="pixel text-[clamp(8rem,2rem+26vw,24rem)] leading-[0.75]! text-one lg:col-span-8">404</p>
        <div className="lg:col-span-4">
          <h1 className="pixel text-title">This page is not here</h1>
          <p className="mt-4 max-w-[40ch] text-lead leading-normal text-muted">The link may be old, or the page may have moved.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/docs">Open the docs</Button>
            <Button href="/" variant="ghost">Go home</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
