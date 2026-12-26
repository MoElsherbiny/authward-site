import Link from "next/link";
import { features } from "@/lib/content/features";
import { mockups } from "./Mockups";

/** Column widths and offsets, so no two neighbours share a size. */
const places = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-32",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-20",
  "lg:col-span-4",
  "lg:col-span-8 lg:mt-24",
];

export function FeatureMosaic() {
  return (
    <section className="ground-invert bg-ink text-fg">
      <div className="shell py-24 lg:py-36">
        <h2 className="pixel max-w-[20ch] text-title">Everything <span className="whitespace-nowrap">sign-in</span> needs, and the checks around it</h2>
        <p className="mt-5 max-w-[52ch] text-pretty text-lead leading-normal text-muted">
          The parts that usually take weeks to get right, built into the core.
        </p>
        <ul className="mt-16 grid gap-x-8 gap-y-16 lg:grid-cols-12">
          {features.map((feature, i) => {
            const Mockup = mockups[feature.mockup];
            return (
              <li key={feature.title} className={places[i]}>
                <Link href={feature.href} className="group block">
                  <div aria-hidden className="flex min-h-72 items-center justify-center bg-raised p-6 sm:p-10">
                    <Mockup />
                  </div>
                  <h3 className="mt-5 text-2xl font-semibold tracking-tight underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-zero">{feature.title}</h3>
                  <p className="mt-2 max-w-[46ch] text-pretty leading-7 text-muted">{feature.body}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
