import { faqs } from "@/lib/content/landing";

export function Faq() {
  return (
    <section className="border-t border-line bg-panel">
      <div className="shell grid gap-x-8 gap-y-10 py-24 lg:grid-cols-12 lg:py-28">
        <h2 className="pixel text-title lg:col-span-4">Questions people ask</h2>
        <div className="border-b border-line lg:col-span-8">
          {faqs.map((item) => (
            <details key={item.q} className="group border-t border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-medium transition-colors hover:text-zero [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden className="pixel shrink-0 text-3xl text-zero transition-transform duration-200 group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[62ch] text-pretty pb-7 text-[17px] leading-7 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
