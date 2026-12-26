import { BattleBand } from "@/components/battle/BattleBand";
import { Button } from "@/components/ui/Button";
import { InstallCommand } from "./InstallCommand";

export function Finale() {
  return (
    <section className="border-t border-line bg-ink">
      <BattleBand className="h-[46svh] min-h-72" strength={1.4} />
      <div className="shell grid gap-x-8 gap-y-10 pb-20 pt-6 lg:grid-cols-12 lg:items-end lg:pb-28">
        <h2 className="pixel text-[clamp(3.25rem,0.5rem+10.5vw,10.5rem)] leading-[0.92]! lg:col-span-8">Own your <span className="whitespace-nowrap">sign-in</span></h2>
        <div className="lg:col-span-4">
          <p className="max-w-[40ch] text-pretty text-lead leading-normal text-muted">Keep users in your own database, with security checks that adapt to each sign-in.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/docs/installation">Get started</Button>
            <Button href="/docs" variant="ghost">Read the docs</Button>
          </div>
          <div className="mt-6 max-w-sm"><InstallCommand /></div>
        </div>
      </div>
    </section>
  );
}
