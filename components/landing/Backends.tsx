import Link from "next/link";
import { backends } from "@/lib/content/landing";

export function Backends() {
  return (
    <section className="border-t border-line">
      <div className="shell grid gap-x-6 gap-y-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-5">
          <h2 className="heading text-title">Not tied to one backend</h2>
          <p className="mt-5 max-w-[42ch] text-pretty text-lead leading-[1.6] text-muted">
            The core never imports a database or a framework. Pick an adapter for your data and an integration for your runtime, and swap either later.
          </p>
        </div>
        <dl className="lg:col-span-7">
          {backends.map((row) => (
            <div key={row.kind} className="grid gap-x-6 gap-y-2 border-t border-line py-4 last:border-b sm:grid-cols-[8rem_1fr] sm:items-center">
              <dt className="text-[15px] text-subtle">{row.kind}</dt>
              <dd className="flex flex-wrap gap-x-6">
                {row.names.map(([name, href]) => (
                  <Link key={name} href={href} className="inline-flex min-h-11 items-center text-xl font-semibold tracking-tight transition-colors hover:text-muted">{name}</Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
