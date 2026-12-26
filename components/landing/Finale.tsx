import { BattleBand } from "@/components/battle/BattleBand";
import { Button } from "@/components/ui/Button";
import { InstallCommand } from "./InstallCommand";

export function Finale() {
  return (
    <section className="overflow-clip border-t border-line bg-ink">
      <BattleBand className="h-72 [mask-image:linear-gradient(black_60%,transparent)] sm:h-80" strength={1.4} />
      <div className="shell flex flex-col items-center pb-24 text-center lg:pb-32">
        <h2 className="heading text-display">Own your <span className="whitespace-nowrap">sign-in</span></h2>
        <p className="mt-5 max-w-[44ch] text-pretty text-lead leading-[1.6] text-muted">Keep users in your own database, with security checks that adapt to each sign-in.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/docs/installation">Get started</Button>
          <Button href="/docs" variant="ghost">Read the docs</Button>
        </div>
        <div className="mt-8 w-full max-w-xs"><InstallCommand /></div>
      </div>
    </section>
  );
}
