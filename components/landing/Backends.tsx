import { Fragment } from "react";
import Link from "next/link";
import { backends } from "@/lib/content/landing";

export function Backends() {
  return (
    <section>
      <div className="clear-shell py-24 lg:py-32">
        <h2 className="pixel text-title">Not tied to one backend</h2>
        <p className="mt-5 max-w-[56ch] text-pretty text-lead leading-normal text-muted">
          The core never imports a database or a framework. Pick an adapter for your data and an integration for your runtime, and swap either later.
        </p>
        <dl className="mt-14 border-b border-line">
          {backends.map((row) => (
            <div key={row.kind} className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[9rem_1fr] sm:items-baseline">
              <dt className="text-muted">{row.kind}</dt>
              <dd className="text-[clamp(1.375rem,1rem+1.5vw,2.25rem)] font-medium leading-[1.5] tracking-tight">
                {row.names.map(([name, href], i) => (
                  <Fragment key={name}>
                    {i > 0 ? <span className="text-subtle">, </span> : null}
                    <Link href={href} className="decoration-zero decoration-2 underline-offset-4 transition-colors hover:text-zero hover:underline">{name}</Link>
                  </Fragment>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
