import Link from "next/link";
import { BattleBand } from "@/components/battle/BattleBand";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";
import { InstallCommand } from "./InstallCommand";
import { SignInConsole } from "./SignInConsole";

export function Hero() {
  return (
    <section>
      {/* Narrow screens have no margins for the battle, so it opens the page instead. */}
      <BattleBand className="h-52 min-[1208px]:hidden" />
      <div className="clear-shell pb-20 pt-6 min-[1208px]:pb-24 min-[1208px]:pt-10">
        <h1 className="pixel max-w-[19ch] text-display">Auth that checks who is signing in, not only their password.</h1>
        <div className="mt-10 grid gap-12 lg:mt-9 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="max-w-[44ch] text-pretty text-lead leading-[1.5] text-muted">
              {site.tagline} Risk-based two-step login, trusted devices and sessions in the database you already use.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/docs/installation">Get started</Button>
              <Button href="/demo" variant="ghost">Try the demo</Button>
            </div>
            <div className="mt-8 max-w-sm"><InstallCommand /></div>
            <p className="mt-6 text-[15px] text-muted">
              Free and open source.{" "}
              <a href={site.github} target="_blank" rel="noreferrer" className="text-fg underline decoration-zero decoration-2 underline-offset-4 hover:text-zero">See the code</a>
            </p>
          </div>
          <div className="lg:col-span-7">
            <SignInConsole />
            <p className="mt-3 text-[15px] text-subtle">
              These are the library&apos;s default points.{" "}
              <Link href="/docs/concepts/risk-and-trust" className="text-fg underline decoration-zero decoration-2 underline-offset-4 hover:text-zero">How scoring works</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
