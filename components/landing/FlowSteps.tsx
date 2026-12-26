import { flowSteps } from "@/lib/content/landing";

/** The four steps of a sign-in, side by side on one hairline grid. */
export function FlowSteps() {
  return (
    <section className="border-y border-line">
      <div className="shell py-20 lg:py-28">
        <div className="grid gap-x-6 gap-y-4 lg:grid-cols-12 lg:items-end">
          <h2 className="heading text-title lg:col-span-7">Four steps on every <span className="whitespace-nowrap">sign-in</span></h2>
          <p className="max-w-[44ch] text-pretty text-lead leading-[1.6] text-muted lg:col-span-4 lg:col-start-9">
            The extra checks run on the server in a few milliseconds. People with a known device never see them.
          </p>
        </div>
        <ol className="mt-12 grid overflow-hidden rounded-xl border border-line bg-ink sm:grid-cols-2 lg:grid-cols-4">
          {flowSteps.map((step) => (
            <li key={step.title} className="-mb-px -me-px flex flex-col border-b border-e border-line p-6">
              <p className="heading text-[2.25rem] tabular-nums">{step.readout}</p>
              <p className="mt-2 text-[15px] leading-6 text-subtle">{step.note}</p>
              <h3 className="mt-10 text-lg font-semibold sm:mt-auto sm:pt-14">{step.title}</h3>
              <p className="mt-1 text-pretty leading-7 text-muted sm:min-h-21">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
